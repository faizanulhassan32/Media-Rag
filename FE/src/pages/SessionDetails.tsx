import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Video as VideoIcon, Calendar, HardDrive, Clock } from 'lucide-react';
import { getSessionDetails, SessionDetailsData } from '@/services/apis';
import VideoPlayer from '@/components/VideoPlayer';
import TranscriptionTab from '@/components/TranscriptionTab';
import NotesTab from '@/components/NotesTab';
import SummaryTab from '@/components/SummaryTab';
import ActionItemsTab from '@/components/ActionItemsTab';
import AIAssistant from '@/components/AIAssistant';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const SessionDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<SessionDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    loadSession();
  }, [id]);

  const loadSession = async () => {
    if (!id) return;
    setLoading(true);
    const data = await getSessionDetails(id);
    setSession(data);
    setLoading(false);
  };

  const handleSeekTo = (timeInSeconds: number) => {
    setCurrentTime(timeInSeconds);
    
    // Smooth scroll to top of page to show video player
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg mb-4">Session not found</p>
          <Button onClick={() => navigate('/sessions')}>Back to Sessions</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/sessions')}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Sessions
          </Button>
          <h1 className="text-2xl font-bold">{session.title}</h1>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(session.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Left Section - 65% */}
          <div className="flex-1 space-y-4" style={{ width: '65%' }}>
            {/* Video Player */}
            <div id="video-player">
              <VideoPlayer
                videoUrl={session.media?.video_url || session.media?.source_url}
                currentTime={currentTime}
                onTimeUpdate={setCurrentTime}
              />
            </div>

            {/* Tabs */}
            <Card className="border-border bg-card">
              <Tabs defaultValue="transcription" className="w-full">
                <TabsList className="w-full grid grid-cols-4 bg-muted/50">
                  <TabsTrigger value="transcription">Transcription</TabsTrigger>
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="action-items">Action Items</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                </TabsList>
                <div className="p-4">
                  <TabsContent value="transcription" className="mt-0">
                    <TranscriptionTab
                      sessionId={session.id}
                      onSeek={handleSeekTo}
                      transcription={session.media.transcription}
                    />
                  </TabsContent>
                  <TabsContent value="summary" className="mt-0">
                    <SummaryTab
                      summary={session.media?.summary}
                    />
                  </TabsContent>
                  <TabsContent value="action-items" className="mt-0">
                    <ActionItemsTab
                      actionItems={session.media?.action_items}
                    />
                  </TabsContent>
                  <TabsContent value="notes" className="mt-0">
                    <NotesTab
                      sessionId={session.id}
                      currentTime={currentTime}
                      onSeek={handleSeekTo}
                    />
                  </TabsContent>
                </div>
              </Tabs>
            </Card>
          </div>

          {/* Right Section - 35% */}
          <div style={{ width: '35%' }}>
            <AIAssistant sessionId={session.id} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default SessionDetails;
