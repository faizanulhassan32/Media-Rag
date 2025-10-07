import os
from dotenv import load_dotenv
load_dotenv()
from supabase import create_client
from groq import Groq

SECRET_KEY = os.getenv('SECRET_KEY')
JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY')

SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_ANON_KEY = os.getenv('SUPABASE_ANON_KEY')
SUPABASE_SERVICE_ROLE_KEY = os.getenv('SUPABASE_SERVICE_ROLE_KEY')

supabase_client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

DG_API_KEY = os.getenv('DG_API_KEY')

GROQ_API_KEY = os.getenv('GROQ_API_KEY')
groq_client = Groq(api_key=GROQ_API_KEY)

USE_PROXY = os.getenv('USE_PROXY', 'False')
PROXY_IP = os.getenv('PROXY_IP')
PROXY_PORT = os.getenv('PROXY_PORT')
PROXY_USERNAME = os.getenv('PROXY_USERNAME')
PROXY_PASSWORD = os.getenv('PROXY_PASSWORD')

TEMP_STORAGE = './temp_storage'

if not os.path.exists(TEMP_STORAGE):
    os.makedirs(TEMP_STORAGE, exist_ok=True)

def cleanup_file(file_path):
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            print(f"[Cleanup] Removed file: {file_path}")
            return True
    except Exception as e:
        print(f"[Cleanup] Error removing file {file_path}: {str(e)}")
    return False