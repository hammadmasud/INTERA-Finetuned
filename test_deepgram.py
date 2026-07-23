import os
import requests
import socket
from dotenv import load_dotenv

load_dotenv()
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")

def test_dns():
    print("Testing DNS resolution for api.deepgram.com...")
    try:
        ip = socket.gethostbyname("api.deepgram.com")
        print(f"Success: api.deepgram.com resolved to {ip}")
    except socket.gaierror as e:
        print(f"DNS Resolution Failed: {e}")

def test_tts():
    url = "https://api.deepgram.com/v1/speak?model=aura-asteria-en"
    headers = {
        "Authorization": f"Token {DEEPGRAM_API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "text": "Hello, this is a test."
    }
    
    print(f"\nTesting API with key: {DEEPGRAM_API_KEY[:5]}...")
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text[:100]}...")
    except Exception as e:
        print(f"API Request Failed: {e}")

if __name__ == "__main__":
    test_dns()
    test_tts()
