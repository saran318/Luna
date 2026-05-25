from dotenv import load_dotenv
import os
from supabase import create_client

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")

supabase = create_client(url, key)

try:
    print("Testing select from user_profiles...")
    res = supabase.table("user_profiles").select("*").limit(1).execute()
    print("Success:", res.data)
except Exception as e:
    print("Error:", e)
