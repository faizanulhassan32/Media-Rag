import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Video, LogOut, Clock, HardDrive, FileVideo, Edit, Trash2, MoreVertical } from 'lucide-react';
import { getSessions, Session, updateSession, deleteSession, createSession } from '@/services/apis';
import AddSessionModal from '@/components/AddSessionModal';
import EditSessionModal from '@/components/EditSessionModal';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

const SessionsList = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<Session | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setLoading(true);
    const data = await getSessions();
    setSessions(data);
    setLoading(false);
  };

  const handleAddSession = async (data: { title: string; categories: string[]; file?: File; youtubeUrl?: string }) => {
    setIsCreating(true);
    setShowAddModal(false);
    try {
      const newSession = await createSession(data);
      setSessions([newSession, ...sessions]);
      toast.success('Session created successfully!');
    } catch (error) {
      console.error('Error creating session:', error);
      toast.error('Failed to create session');
      setShowAddModal(true); // Re-open modal on error
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditSession = (session: Session) => {
    setEditingSession(session);
  };

  const handleUpdateSession = async (updatedSession: Session) => {
    setIsUpdating(true);
    try {
      await updateSession(updatedSession.id, {
        title: updatedSession.title,
        category: updatedSession.categories.join(', '),
      });
      setSessions(sessions.map(s => s.id === updatedSession.id ? updatedSession : s));
      setEditingSession(null);
      toast.success('Session updated successfully');
    } catch (error) {
      console.error('Error updating session:', error);
      toast.error('Failed to update session');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteSession = (session: Session) => {
    setSessionToDelete(session);
    setShowDeleteDialog(true);
  };

  const confirmDeleteSession = async () => {
    if (!sessionToDelete) return;

    setIsDeleting(true);
    try {
      await deleteSession(sessionToDelete.id);
      setSessions(sessions.filter(s => s.id !== sessionToDelete.id));
      setShowDeleteDialog(false);
      setSessionToDelete(null);
      toast.success('Session deleted successfully');
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Failed to delete session');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogout = () => {
    navigate('/');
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
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              VidVerse
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="h-7 text-xs">
            <LogOut className="h-3 w-3 mr-1" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 relative">
        {/* Loading Overlay */}
        {(isDeleting || isUpdating || isCreating) && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-20 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground text-sm">
                {isCreating ? 'Creating session...' : isDeleting ? 'Deleting session...' : 'Updating session...'}
              </p>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Sessions</h2>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Manage and view all your video sessions
            </p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-primary hover:opacity-90 h-8 text-xs"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add New Session
          </Button>
        </div>

        {/* Category Filter */}
        {!loading && sessions.length > 0 && (
          <div className="mb-4 animate-fade-in">
            <div className="flex justify-center flex-wrap gap-2">
              {allCategories.map((category) => (
                <Badge
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  className={`cursor-pointer transition-all duration-200 px-3 py-1 text-xs font-medium ${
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="border-border bg-card animate-pulse">
                <CardHeader className="pb-2">
                  <div className="h-4 bg-muted rounded w-3/4 mb-1"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-1">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredSessions.length === 0 ? (
          <Card className="border-border bg-card animate-fade-in">
            <CardContent className="py-8 text-center">
              <Video className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-base font-medium mb-1">
                {selectedCategory === 'All' ? 'No sessions yet' : `No sessions in "${selectedCategory}"`}
              </h3>
              <p className="text-muted-foreground mb-3 text-sm">
                {selectedCategory === 'All'
                  ? 'Create your first session to get started'
                  : 'Try selecting a different category or create a new session'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-all duration-300 ${
              isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
          >
            {filteredSessions.map((session, index) => (
              <Card
                key={session.id}
                className="border-border bg-card hover:border-primary/50 transition-all cursor-pointer group animate-fade-in relative"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => navigate(`/session/${session.id}`)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between mb-1">
                    <CardTitle className="text-base group-hover:text-primary transition-colors flex-1 pr-6">
                      {session.title}
                    </CardTitle>
                    <div className="flex items-center gap-1">
                      {session.transcriptionLanguage && (
                        <Badge className="bg-secondary text-secondary-foreground text-xs px-1 py-0">
                          {new Intl.DisplayNames(['en'], { type: 'language' }).of(session.transcriptionLanguage) || session.transcriptionLanguage}
                        </Badge>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditSession(session); }}>
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => { e.stopPropagation(); handleDeleteSession(session); }}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-1">
                    {session.categories.map((cat) => (
                      <Badge
                        key={cat}
                        variant="outline"
                        className="text-xs px-1 py-0"
                      >
                        {cat}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Created : {session.createdAt}
                  </p>
                </CardHeader>
                <CardContent className="space-y-1 pt-0">
                  <div className="flex items-center text-xs text-muted-foreground">
                    <FileVideo className="h-3 w-3 mr-1" />
                    <span className="truncate">{session.fileName}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center text-muted-foreground">
                      <HardDrive className="h-3 w-3 mr-1" />
                      {session.fileSize}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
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

      {/* Edit Session Modal */}
      {editingSession && (
        <EditSessionModal
          open={!!editingSession}
          onClose={() => setEditingSession(null)}
          onSuccess={handleUpdateSession}
          session={editingSession}
          availableCategories={allCategories.slice(1)} // Exclude 'All'
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{sessionToDelete?.title}"? This action cannot be undone and will permanently remove all associated notes, chat history, and media files.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSession}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SessionsList;
