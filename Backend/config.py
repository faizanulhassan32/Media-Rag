import os
from supabase import create_client
from groq import Groq
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
load_dotenv()


SECRET_KEY = os.getenv('SECRET_KEY')
JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY')


FRONTEND_BUILD_DIR = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'dist')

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

embedding_model = SentenceTransformer('all-MiniLM-L6-v2')


if not os.path.exists(TEMP_STORAGE):
    os.makedirs(TEMP_STORAGE, exist_ok=True)


class YouTubeFile:
    def __init__(self, file_path):
        self.filename = os.path.basename(file_path)
        self.file_path = file_path
    def read(self):
        with open(self.file_path, 'rb') as f:
            return f.read()
    def seek(self, pos):
        pass

def cleanup_file(file_path):
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            return True
    except Exception as e:
        print(f"[Cleanup] Error removing file {file_path}: {str(e)}")
    return False