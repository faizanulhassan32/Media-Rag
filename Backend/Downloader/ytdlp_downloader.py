import os
from yt_dlp import YoutubeDL
from Downloader.base_downloader import YT_Downloader

class YTDLP_Downloader(YT_Downloader):

    def download_video(self):
        try:
            ydl_opts = {}
            proxy_url = f"http://{self.proxy_username}:{self.proxy_password}@{self.proxy_ip}:{self.proxy_port}"
            
            if self.use_proxy:
                ydl_opts['proxy'] = proxy_url

            with YoutubeDL(ydl_opts) as ydl:
                filename = self.generate_unique_filename("video", "m4a")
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
                        
                    with YoutubeDL(ydl_opts) as ydl:
                        ydl.download([self.url])
                    
                    return os.path.join(self.download_folder, filename)
                else:
                    print('[ytdlp] No Suitable Format Found')
                    raise Exception(f"[ytdlp] No Suitable Format Found")
        except Exception as e:
            print(f"[ytdlp] Error {str(e)}")
            raise Exception(f"[ytdlp] Error: {str(e)}")