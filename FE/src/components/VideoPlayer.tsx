import { useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Play } from 'lucide-react';

interface VideoPlayerProps {
  videoUrl?: string;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
}

const VideoPlayer = ({ videoUrl, currentTime, onTimeUpdate }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isSeekingRef = useRef(false);

  useEffect(() => {
    if (videoRef.current && !isSeekingRef.current) {
      const diff = Math.abs(currentTime - videoRef.current.currentTime);
      if (diff > 0.5) { // Only seek if difference is more than 0.5 seconds
        isSeekingRef.current = true;
        videoRef.current.currentTime = currentTime;
        // Reset the flag after a short delay
        setTimeout(() => {
          isSeekingRef.current = false;
        }, 100);
      }
    }
  }, [currentTime]);

  const handleTimeUpdate = () => {
    if (videoRef.current && !isSeekingRef.current) {
      onTimeUpdate(videoRef.current.currentTime);
    }
  };

  return (
    <Card className="border-border bg-card overflow-hidden">
      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          className="w-full aspect-video bg-black"
          onTimeUpdate={handleTimeUpdate}
        >
          Your browser does not support the video tag.
        </video>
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
