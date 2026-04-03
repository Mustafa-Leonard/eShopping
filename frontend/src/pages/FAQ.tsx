import { HelpCircle, ChevronDown, Package, Clock, CreditCard, Repeat } from 'lucide-react';

const QA = [
    { q: "How do your product recommendations work?", a: "Our smart assistant analyzes your browsing patterns and purchase history to provide tailored discounts and insights on products you'll love.", icon: <HelpCircle className="w-5 h-5 text-primary" /> },
    { q: "How long does delivery take?", a: "Standard delivery takes 1-3 business days within Nairobi and its environs. You can track your order in real-time from your account dashboard.", icon: <Clock className="w-5 h-5 text-primary" /> },
    { q: "What payment methods do you accept?", a: "We accept all major payments including Visa, Mastercard, AMEX, PayPal, and M-Pesa. All your transactions are protected by industry-standard encryption.", icon: <CreditCard className="w-5 h-5 text-primary" /> },
    { q: "What is your return policy?", a: "We offer a 7-day return policy for defective items. Once we inspect the returned product, we will issue a replacement or a full refund.", icon: <Repeat className="w-5 h-5 text-primary" /> },
    { q: "Can I get notified when an item is back in stock?", a: "Yes! Click the 'Notify Me' button on any out-of-stock product page, and we'll send you an email or notification as soon as it's available again.", icon: <Package className="w-5 h-5 text-primary" /> },
];

const FAQ = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-12 text-center">
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">FAQ & Help Center</h1>
                    <p className="text-slate-500 text-lg font-medium">Have questions? We're here to help.</p>
                </div>

                <div className="space-y-4">
                    {QA.map((faq, index) => (
                        <details key={index} className="bg-white rounded-2xl border hover:shadow-md transition-all group p-6 cursor-pointer">
                            <summary className="flex items-center justify-between font-bold text-lg text-slate-800 list-none outline-none">
                                <div className="flex items-center gap-4">
                                    {faq.icon}
                                    {faq.q}
                                </div>
                                <ChevronDown className="w-5 h-5 text-slate-400 transition-transform group-open:rotate-180" />
                            </summary>
                            <div className="mt-4 pl-9 text-slate-600 leading-relaxed text-sm md:text-base pt-4 border-t border-slate-50">
                                {faq.a}
                            </div>
                        </details>
                    ))}
                </div>

                <div className="mt-16 text-center">
                    <p className="text-slate-500 mb-6 font-medium">Still have questions?</p>
                    <a href="/contact" className="btn-primary inline-flex h-12 px-8 font-bold text-xs items-center uppercase tracking-widest">Contact Support</a>
                </div>
            </div>
        </div>
    );
};

export default FAQ;
