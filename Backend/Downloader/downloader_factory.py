from Downloader.base_downloader import YT_Downloader
from Downloader.ytdlp_downloader import YTDLP_Downloader

class DownloaderFactory:
    @staticmethod
    def get_downloader(service: str, url: str) -> YT_Downloader:
        downloaders = {
            "ytdlp": YTDLP_Downloader,
        }
        downloader = downloaders.get(service.lower())
        if downloader is None:
            raise ValueError(f"No downloader available for {service}")
        return downloader(url)