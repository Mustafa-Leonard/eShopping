import requests

resp2 = requests.post('http://localhost:8000/api/v1/chatbot/session/')
session_id = resp2.json().get('session_id')

tests = [
    'do you have any iphnes?', # Typo in iphones
    'how long does delvery take?', # Typo in delivery
    'what is a processor?',
    'tell me about smsung galaxy', # Typo in samsung
    'I want to retun a broken item' # Typo in return
]

for t in tests:
    resp = requests.post(f'http://localhost:8000/api/v1/chatbot/message/{session_id}/', json={'message': t})
    if resp.status_code == 201:
        print(f'Q: {t}\\nA: {resp.json().get("message")}\\n')
    else:
        print(f'Fail for {t}: {resp.status_code} - {resp.text}')
