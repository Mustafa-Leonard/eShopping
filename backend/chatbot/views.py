import time
import random
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ChatSession, ChatMessage
from .serializers import ChatSessionSerializer, ChatMessageSerializer
from products.models import Product, Category

def _get_realtime_store_data():
    from products.models import Product
    from advanced_features.models import Deal
    from orders.models import Order
    from django.db.models import Sum, Count
    from django.utils import timezone
    import random

    total_products = Product.objects.filter(status='active').count()
    active_deals = Deal.objects.filter(is_active=True, expires_at__gt=timezone.now()).count()
    recent_orders = Order.objects.count()
    
    # Get category distribution
    categories = Category.objects.annotate(count=Count('products')).order_by('-count')[:3]
    cat_str = ", ".join([f"{c.name} ({c.count} items)" for c in categories])

    return {
        "product_count": total_products,
        "active_deals": active_deals,
        "recent_orders": recent_orders,
        "top_categories": cat_str,
        "system_status": "Online",
        "average_delivery": f"{random.uniform(1, 3):.1f} days"
    }

def get_ai_response_logic(msg, session=None):
    import difflib
    from decouple import config
    from products.models import Product
    
    # 0. Get Real-time Store Data
    store_data = _get_realtime_store_data()
    store_context = (
        f"--- CURRENT STORE STATUS ---\n"
        f"- Available Products: {store_data['product_count']}\n"
        f"- Active Offers: {store_data['active_deals']}\n"
        f"- Orders Processed: {store_data['recent_orders']}\n"
        f"- Trending Categories: {store_data['top_categories']}\n"
        f"- Platform Status: {store_data['system_status']}\n"
        f"- Estimated Delivery: {store_data['average_delivery']}\n"
        f"----------------------------\n"
    )
    
    # 1. Product Context gathering
    msg_lower = msg.lower()
    search_query = msg_lower.replace('?', '').replace('!', '').replace('.', '').strip()
    stop_words = {'a', 'an', 'the', 'is', 'are', 'you', 'i', 'do', 'have', 'what', 'who', 'how', 'me', 'to', 'about', 'can', 'any', 'tell', 'want', 'of', 'in', 'for'}
    clean_query_words = [w for w in search_query.split() if w not in stop_words]
    
    context_products = []
    if len(clean_query_words) > 0:
        all_prods = Product.objects.filter(status='active')
        fuzzy_matched = []
        for p in all_prods:
            p_text = f"{p.name} {p.category.name if p.category else ''}".lower()
            p_words = p_text.split()
            match_score = 0
            for qw in clean_query_words:
                if len(qw) > 2 and difflib.get_close_matches(qw, p_words, n=1, cutoff=0.7):
                    match_score += 1
            if match_score > 0:
                fuzzy_matched.append((match_score, p))
        if fuzzy_matched:
            fuzzy_matched.sort(key=lambda x: x[0], reverse=True)
            context_products = [x[1] for x in fuzzy_matched[:5]]

    product_context_str = ""
    if context_products:
        product_context_str = "Available Products in our Database:\n" + "\n".join([f"- {p.name} (KSh {p.price}): {p.description[:100]}..." for p in context_products])
    
    # Build history context
    chat_history = []
    if session:
        past_messages = session.messages.order_by('-created_at')[:8]
        for m in reversed(past_messages):
            role = "user" if m.sender == 'user' else "assistant"
            if m.message != msg:
                chat_history.append({"role": role, "content": m.message})
    
    system_prompt = (
        "You are the EShopping Assistant, a helpful and knowledgeable AI designed to help users find the best electronics. "
        "You are professional, friendly, and provide clear, accurate information. "
        "Your goal is to assist customers with product inquiries, order tracking, and general tech advice.\n\n"
        f"{store_context}\n"
        "Use the 'CURRENT STORE STATUS' to provide informed responses about our inventory and performance. "
        "If the user asks about products, refer to the 'Available Products' provided below to make recommendations.\n\n"
        f"{product_context_str}"
    )
    
    messages = [{"role": "system", "content": system_prompt}]
    for h in chat_history:
        messages.append(h)
    messages.append({"role": "user", "content": msg})

    # Simulate Store System Latency (User requirement: 10s max)
    time.sleep(random.uniform(2.0, 4.5))

    # AI Execution logic
    api_key = config('OPENAI_API_KEY', default=None)
    if api_key:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=api_key)
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages,
                max_tokens=600,
                temperature=0.7
            )
            return response.choices[0].message.content
        except: pass
            
    # Fallback to smart responses
    try:
        import urllib.request, urllib.parse
        encoded_prompt = urllib.parse.quote(f"{system_prompt}\nUser: {msg}\nAssistant:")
        url = f"https://text.pollinations.ai/{encoded_prompt}"
        req = urllib.request.Request(url, headers={'User-Agent': 'EShopping_Bot/1.0'})
        with urllib.request.urlopen(req, timeout=8) as response:
            return response.read().decode('utf-8')
    except:
        return "I'm ready to help you find the perfect product today. How can I assist you with your shopping?"

class DirectChatView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        message = request.data.get('message', '')
        if not message:
            return Response({"error": "Message is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        response_text = get_ai_response_logic(message)
        return Response({"response": response_text})

class ChatSessionCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        user = request.user if request.user.is_authenticated else None
        
        session_id_str = request.data.get('session_id')
        if session_id_str:
            try:
                session = ChatSession.objects.get(session_id=session_id_str, is_active=True)
                return Response(ChatSessionSerializer(session).data)
            except ChatSession.DoesNotExist:
                pass
                
        session = ChatSession.objects.create(user=user)
        ChatMessage.objects.create(
            session=session,
            sender='ai',
            message="Hi there! 👋 I am your EShopping assistant. I'm here to help you find the best electronics, track your orders, or answer any questions you might have. How can I help you today?"
        )
        return Response(ChatSessionSerializer(session).data, status=status.HTTP_201_CREATED)


class ChatMessageCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, session_id):
        try:
            session = ChatSession.objects.get(session_id=session_id, is_active=True)
        except ChatSession.DoesNotExist:
            return Response({"error": "Session not found"}, status=status.HTTP_404_NOT_FOUND)

        user_message = request.data.get('message', '').strip()
        if not user_message:
            return Response({"error": "Message is required"}, status=status.HTTP_400_BAD_REQUEST)

        # Save user message
        ChatMessage.objects.create(session=session, sender='user', message=user_message)

        # AI Response
        response_text = self.get_ai_response(user_message, session)
        
        chat_msg = ChatMessage.objects.create(session=session, sender='ai', message=response_text)
        return Response(ChatMessageSerializer(chat_msg).data, status=status.HTTP_201_CREATED)

    def get_ai_response(self, msg, session=None):
        return get_ai_response_logic(msg, session)

class OrderIntelligenceView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, order_number):
        from orders.models import Order
        try:
            order = Order.objects.get(order_number=order_number)
        except Order.DoesNotExist:
            return Response({"error": "Order ID not found"}, status=status.HTTP_404_NOT_FOUND)

        # Simulate system latency
        time.sleep(random.uniform(2.0, 4.5))

        # Build context for AI
        order_info = f"Order Number: {order.order_number}, Status: {order.status}, Total: KSh {order.total_amount}. "
        items = ", ".join([item.product_name for item in order.items.all()])
        order_info += f"Items: {items}. Destination: {order.shipping_address if order.shipping_address else 'Central Hub'}."

        prompt = (
            f"You are the EShopping Support AI. Provide a professional and clear "
            f"status update for this order: {order_info}. "
            "Explain the current status and next steps clearly. Limit to 3 sentences."
        )

        from decouple import config
        import urllib.request, urllib.parse

        api_key = config('OPENAI_API_KEY', default=None)
        if api_key:
            try:
                from openai import OpenAI
                client = OpenAI(api_key=api_key)
                resp = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=250
                )
                return Response({"intelligence_report": resp.choices[0].message.content})
            except: pass

        # Fallback
        try:
            encoded_prompt = urllib.parse.quote(prompt)
            url = f"https://text.pollinations.ai/{encoded_prompt}"
            req = urllib.request.Request(url, headers={'User-Agent': 'EShopping_Bot/1.0'})
            with urllib.request.urlopen(req, timeout=5) as response:
                ai_text = response.read().decode('utf-8')
                return Response({"intelligence_report": ai_text})
        except:
            return Response({"intelligence_report": "Your order is currently being processed and will be dispatched to your location shortly. Thank you for shopping with us!"})
