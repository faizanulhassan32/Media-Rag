from abc import ABC, abstractmethod
from datetime import datetime
import os
from dotenv import load_dotenv
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import TEMP_STORAGE

load_dotenv()

class YT_Downloader(ABC):

    def __init__(self, url: str):
        self.url = url
        self.download_folder = TEMP_STORAGE
        self.use_proxy = True if os.getenv("USE_PROXY") and os.getenv("USE_PROXY") == 'True' else False
        self.proxy_ip = os.getenv("PROXY_IP")
        self.proxy_port = os.getenv("PROXY_PORT")
        self.proxy_username = os.getenv("PROXY_USERNAME")
        self.proxy_password = os.getenv("PROXY_PASSWORD")
        os.makedirs(self.download_folder, exist_ok=True)

    @abstractmethod
    def download_video(self) -> str:
        pass

    def generate_unique_filename(self, prefix, extension):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        filename = f"{prefix}_{timestamp}.{extension}"
        return filename