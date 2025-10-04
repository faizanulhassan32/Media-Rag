import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Video, LogOut, Clock, HardDrive, FileVideo } from 'lucide-react';
import { getSessions, Session } from '@/services/apis';
import AddSessionModal from '@/components/AddSessionModal';

const SessionsList = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setLoading(true);
    const data = await getSessions();
    setSessions(data);
    setLoading(false);
  };

  const handleAddSession = (newSession: Session) => {
    setSessions([newSession, ...sessions]);
    setShowAddModal(false);
  };

  const handleLogout = () => {
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-secondary text-secondary-foreground';
      case 'processing':
        return 'bg-primary/20 text-primary';
      case 'failed':
        return 'bg-destructive text-destructive-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  // Get unique categories from all sessions
  const allCategories = ['All', ...Array.from(
    new Set(sessions.flatMap(session => session.categories))
  ).sort()];

  // Filter sessions by selected category
  const filteredSessions = selectedCategory === 'All'
    ? sessions
    : sessions.filter(session => session.categories.includes(selectedCategory));

  const handleCategoryChange = (category: string) => {
    setIsTransitioning(true);
    setSelectedCategory(category);
    setTimeout(() => setIsTransitioning(false), 300);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              VidVerse
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">Sessions</h2>
            <p className="text-muted-foreground mt-1">
              Manage and view all your video sessions
            </p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-primary hover:opacity-90"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New Session
          </Button>
        </div>

        {/* Category Filter */}
        {!loading && sessions.length > 0 && (
          <div className="mb-6 animate-fade-in">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium text-muted-foreground">Filter by category:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((category) => (
                <Badge
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedCategory === category
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90 scale-105'
                      : 'hover:border-primary hover:text-primary'
                  }`}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                  {category !== 'All' && (
                    <span className="ml-1 text-xs opacity-70">
                      ({sessions.filter(s => s.categories.includes(category)).length})
                    </span>
                  )}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Sessions Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-border bg-card animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded"></div>
                    <div className="h-4 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <Card className="border-border bg-card animate-fade-in">
            <CardContent className="py-12 text-center">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {selectedCategory === 'All' ? 'No sessions yet' : `No sessions in "${selectedCategory}"`}
              </h3>
              <p className="text-muted-foreground mb-4">
                {selectedCategory === 'All'
                  ? 'Create your first session to get started'
                  : 'Try selecting a different category or create a new session'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-300 ${
              isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
          >
            {filteredSessions.map((session, index) => (
              <Card
                key={session.id}
                className="border-border bg-card hover:border-primary/50 transition-all cursor-pointer group animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => navigate(`/session/${session.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {session.title}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {session.transcriptionLanguage && (
                        <Badge className="bg-purple-100 text-black border-purple-200 text-xs">
                          {new Intl.DisplayNames(['en'], { type: 'language' }).of(session.transcriptionLanguage) || session.transcriptionLanguage}
                        </Badge>
                      )}
                      <Badge className={getStatusColor(session.status)}>
                        {session.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {session.categories.map((cat) => (
                      <Badge
                        key={cat}
                        variant="outline"
                        className="text-xs"
                      >
                        {cat}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Created : {session.createdAt}
                  </p>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <FileVideo className="h-4 w-4 mr-2" />
                    {session.fileName}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <HardDrive className="h-4 w-4 mr-2" />
                      {session.fileSize}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Clock className="h-4 w-4 mr-2" />
                      {session.duration}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Add Session Modal */}
      <AddSessionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={handleAddSession}
        availableCategories={allCategories.slice(1)} // Exclude 'All'
      />
    </div>
  );
};

export default SessionsList;
