import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Video as VideoIcon, Calendar, HardDrive, Clock, LogOut } from 'lucide-react';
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

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/');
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
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/sessions')}
            className="h-7 text-xs"
          >
            <ArrowLeft className="h-3 w-3 mr-1" />
            Back to Sessions
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="h-7 text-xs"
          >
            <LogOut className="h-3 w-3 mr-1" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-3">
        <div className="flex gap-4">
          {/* Left Section - 65% */}
          <div className="flex-1 space-y-3" style={{ width: '65%' }}>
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
                <TabsList className="w-full grid grid-cols-4 bg-muted/50 h-8">
                  <TabsTrigger value="transcription" className="text-xs">Transcription</TabsTrigger>
                  <TabsTrigger value="summary" className="text-xs">Summary</TabsTrigger>
                  <TabsTrigger value="action-items" className="text-xs">Action Items</TabsTrigger>
                  <TabsTrigger value="notes" className="text-xs">Notes</TabsTrigger>
                </TabsList>
                <div className="p-3">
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
