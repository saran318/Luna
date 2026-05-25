from openai import OpenAI
from config import GROQ_API_KEY

def get_groq_client():
    if GROQ_API_KEY and GROQ_API_KEY != "your_groq_api_key_here":
        return OpenAI(
            base_url="https://api.groq.com/openai/v1",
            api_key=GROQ_API_KEY
        )
    return None

client = get_groq_client()
