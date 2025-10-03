import os
from yt_dlp import YoutubeDL
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class YTDLP_Downloader:

    def __init__(self, url: str):
        self.url = url
        self.download_folder = 'temp_storage'
        self.use_proxy = True if os.getenv("USE_PROXY") and os.getenv("USE_PROXY") == 'True' else False
        self.proxy_ip = os.getenv("PROXY_IP")
        self.proxy_port = os.getenv("PROXY_PORT")
        self.proxy_username = os.getenv("PROXY_USERNAME")
        self.proxy_password = os.getenv("PROXY_PASSWORD")
        os.makedirs(self.download_folder, exist_ok=True)

    def generate_unique_filename(self, prefix, extension):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        filename = f"{prefix}_{timestamp}.{extension}"
        return filename

    def download_video(self):
        try:
            ydl_opts = {}
            proxy_url = f"http://{self.proxy_username}:{self.proxy_password}@{self.proxy_ip}:{self.proxy_port}"
            
            if self.use_proxy:
                print(f"[ytdlp] Using Proxy")
                ydl_opts['proxy'] = proxy_url

            with YoutubeDL(ydl_opts) as ydl:
                filename = self.generate_unique_filename("video", "m4a")
                print('[ytdlp] Downloading Youtube Video...')
                info = ydl.extract_info(self.url, download=False)

                formats = [f for f in info['formats'] 
                        if f.get('acodec', 'none') != 'none' or f.get('audio_ext', 'none') == 'mp4']
                
                if formats:
                    smallest_format = formats[0]
                    ydl_opts = {}   
                    ydl_opts['format'] = smallest_format['format_id']
                    ydl_opts['outtmpl'] = f'{self.download_folder}/{filename}'
                    ydl_opts['fragment_retries'] = 10
                    ydl_opts['retries'] = 5

                    if self.use_proxy:
                        ydl_opts['proxy'] = proxy_url
                        print(f"[ytdlp] Using Proxy = {ydl_opts['proxy']}")
                        
                    with YoutubeDL(ydl_opts) as ydl:
                        ydl.download([self.url])
                    
                    print('[ytdlp] Video Downloaded Successfully!!')
                    return os.path.join(self.download_folder, filename)
                else:
                    print('[ytdlp] No Suitable Format Found')
                    raise Exception(f"[ytdlp] No Suitable Format Found")
        except Exception as e:
            print(f"[ytdlp] Error {str(e)}")
            raise Exception(f"[ytdlp] Error: {str(e)}")

def download_youtube_video(url):
    downloader = YTDLP_Downloader(url)
    return downloader.download_video()