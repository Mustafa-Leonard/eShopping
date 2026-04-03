import requests
import json

try:
    # 1. Start session
    resp1 = requests.post('http://localhost:8000/api/v1/chatbot/session/')
    print('Started session Status:', resp1.status_code)
    print('Started session Body:', resp1.text)
    
    if resp1.status_code == 201:
        session_id = resp1.json().get('session_id')
        print('Session ID:', session_id)

        # 2. Ask Wikipedia question
        resp2 = requests.post(f'http://localhost:8000/api/v1/chatbot/message/{session_id}/', json={'message': 'What is quantum computing?'})
        print('\nQ: What is quantum computing?')
        print('A Status:', resp2.status_code)
        print('A Body:', resp2.text)
        
        # 3. Ask Store question
        resp3 = requests.post(f'http://localhost:8000/api/v1/chatbot/message/{session_id}/', json={'message': 'how do I get refund?'})
        print('\nQ: how do I get refund?')
        print('A Status:', resp3.status_code)
        print('A Body:', resp3.text)
except Exception as e:
    print('Error:', e)
