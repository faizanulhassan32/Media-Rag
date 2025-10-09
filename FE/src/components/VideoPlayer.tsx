import { useRef, useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Play } from 'lucide-react';

interface VideoPlayerProps {
  videoUrl?: string;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
}

const VideoPlayer = ({ videoUrl, currentTime, onTimeUpdate }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isSeekingRef = useRef(false);
  const [embedUrl, setEmbedUrl] = useState<string>('');

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const getYouTubeVideoId = (url: string) => {
    const videoIdMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    return videoIdMatch ? videoIdMatch[1] : null;
  };

  useEffect(() => {
    if (videoUrl && isYouTubeUrl(videoUrl)) {
      const videoId = getYouTubeVideoId(videoUrl);
      if (videoId) {
        setEmbedUrl(`https://www.youtube.com/embed/${videoId}?enablejsapi=1`);
      }
    }
  }, [videoUrl]);

  useEffect(() => {
    if (videoRef.current && !isSeekingRef.current && videoUrl && !isYouTubeUrl(videoUrl)) {
      const diff = Math.abs(currentTime - videoRef.current.currentTime);
      if (diff > 0.5) {
        isSeekingRef.current = true;
        videoRef.current.currentTime = currentTime;
        setTimeout(() => {
          isSeekingRef.current = false;
        }, 100);
      }
    } else if (videoUrl && isYouTubeUrl(videoUrl) && iframeRef.current && currentTime > 0) {
      const videoId = getYouTubeVideoId(videoUrl);
      if (videoId) {
        const timestampUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&start=${Math.floor(currentTime)}&autoplay=1`;
        iframeRef.current.src = timestampUrl;
      }
    }
  }, [currentTime, videoUrl]);

  const handleTimeUpdate = () => {
    if (videoRef.current && !isSeekingRef.current) {
      onTimeUpdate(videoRef.current.currentTime);
    }
  };

  return (
    <Card className="border-border bg-card overflow-hidden">
      {videoUrl ? (
        isYouTubeUrl(videoUrl) ? (
          <iframe
            ref={iframeRef}
            src={embedUrl}
            className="w-full aspect-video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="YouTube Video Player"
          />
        ) : (
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            className="w-full aspect-video bg-black"
            onTimeUpdate={handleTimeUpdate}
          >
            Your browser does not support the video tag.
          </video>
        )
      ) : (
        <div className="w-full aspect-video bg-muted flex items-center justify-center">
          <div className="text-center">
            <Play className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">Video processing in progress</p>
          </div>
        </div>
      )}
    </Card>
  );
};

export default VideoPlayer;
