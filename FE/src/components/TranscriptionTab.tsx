import { useState, useEffect } from 'react';
import { TranscriptionSegment } from '@/services/apis';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

interface TranscriptionTabProps {
  sessionId: string;
  onSeek: (timeInSeconds: number) => void;
  transcription?: TranscriptionSegment[];
}

const TranscriptionTab = ({ sessionId, onSeek, transcription: propTranscription }: TranscriptionTabProps) => {
  const [transcription, setTranscription] = useState<TranscriptionSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [speakerColors, setSpeakerColors] = useState<Record<string, string>>({});

  // Predefined colors for speakers
  const speakerColorPalette = [
    'bg-blue-100 text-blue-800 border-blue-200',
    'bg-green-100 text-green-800 border-green-200',
    'bg-purple-100 text-purple-800 border-purple-200',
    'bg-orange-100 text-orange-800 border-orange-200',
    'bg-pink-100 text-pink-800 border-pink-200',
    'bg-indigo-100 text-indigo-800 border-indigo-200',
    'bg-red-100 text-red-800 border-red-200',
    'bg-yellow-100 text-yellow-800 border-yellow-200',
    'bg-teal-100 text-teal-800 border-teal-200',
    'bg-cyan-100 text-cyan-800 border-cyan-200',
    'bg-lime-100 text-lime-800 border-lime-200',
    'bg-emerald-100 text-emerald-800 border-emerald-200',
    'bg-sky-100 text-sky-800 border-sky-200',
    'bg-violet-100 text-violet-800 border-violet-200',
    'bg-rose-100 text-rose-800 border-rose-200',
    'bg-amber-100 text-amber-800 border-amber-200',
    'bg-slate-100 text-slate-800 border-slate-200',
    'bg-zinc-100 text-zinc-800 border-zinc-200',
    'bg-neutral-100 text-neutral-800 border-neutral-200',
    'bg-stone-100 text-stone-800 border-stone-200'
  ];

  useEffect(() => {
    if (propTranscription) {
      // Parse transcription if it's an array of segments
      const parsed = propTranscription.map((seg: any, index: number) => ({
        id: seg.id || index.toString(),
        timestamp: seg.timestamp || '00:00:00',
        speaker: seg.speaker || 'Unknown',
        text: seg.text || '',
        timeInSeconds: timestampToSeconds(seg.timestamp) || seg.start || seg.timeInSeconds || 0
      }));
      setTranscription(parsed);

      // Extract unique speakers and assign colors
      const uniqueSpeakers = [...new Set(parsed.map(seg => seg.speaker))];
      const colors: Record<string, string> = {};
      uniqueSpeakers.forEach((speaker, index) => {
        colors[speaker] = speakerColorPalette[index % speakerColorPalette.length];
      });
      setSpeakerColors(colors);

      setLoading(false);
    } else {
      setTranscription([]);
      setSpeakerColors({});
      setLoading(false);
    }
  }, [propTranscription]);

  const timestampToSeconds = (timestamp: string): number => {
    if (!timestamp || typeof timestamp !== 'string') return 0;
    
    const parts = timestamp.split(':');
    if (parts.length === 3) {
      const hours = parseInt(parts[0]) || 0;
      const minutes = parseInt(parts[1]) || 0;
      const seconds = parseInt(parts[2]) || 0;
      return hours * 3600 + minutes * 60 + seconds;
    }
    return 0;
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
            <div className="h-3 bg-muted rounded w-full"></div>
            <div className="h-3 bg-muted rounded w-5/6 mt-1"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px] pr-4">
      {/* Speaker Legend */}
      {Object.keys(speakerColors).length > 1 && (
        <div className="mb-4 p-3 bg-muted/30 rounded-lg">
          <h4 className="text-sm font-medium mb-2 text-muted-foreground">Speakers</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(speakerColors).map(([speaker, colorClass]) => (
              <span key={speaker} className={`px-2 py-1 text-xs font-medium rounded-md border ${colorClass}`}>
                {speaker}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {transcription.map((segment) => (
          <div
            key={segment.id}
            className="border-l-2 border-primary/30 pl-4 hover:border-primary transition-colors"
          >
            <div className="flex items-start gap-2 mb-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 text-xs font-mono text-primary hover:text-accent hover:bg-transparent"
                onClick={() => onSeek(segment.timeInSeconds)}
              >
                {segment.timestamp}
              </Button>
              <span className={`px-2 py-1 text-xs font-medium rounded-md border ${speakerColors[segment.speaker] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                {segment.speaker}
              </span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">
              {segment.text}
            </p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};

export default TranscriptionTab;
