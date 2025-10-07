import { useState, useEffect } from 'react';
import { getNotes, createNote, updateNote, deleteNote, Note } from '@/services/apis';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface NotesTabProps {
  sessionId: string;
  currentTime: number;
  onSeek: (timeInSeconds: number) => void;
}

const NotesTab = ({ sessionId, currentTime, onSeek }: NotesTabProps) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');

  useEffect(() => {
    loadNotes();
  }, [sessionId]);

  const loadNotes = async () => {
    setLoading(true);
    const data = await getNotes(sessionId);
    setNotes(data);
    setLoading(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddNote = async () => {
    if (!newNoteText.trim()) {
      toast.error('Please enter note text');
      return;
    }

    try {
      const newNote = await createNote(sessionId, {
        timestamp: formatTime(currentTime),
        text: newNoteText,
        timeInSeconds: currentTime,
      });
      setNotes([...notes, newNote]);
      setNewNoteText('');
      setIsAdding(false);
      toast.success('Note added');
    } catch (error) {
      toast.error('Failed to add note');
    }
  };

  const handleEditNote = async (id: string) => {
    if (!editText.trim()) {
      toast.error('Note text cannot be empty');
      return;
    }

    try {
      await updateNote(id, { text: editText }, sessionId);
      setNotes(notes.map((n) => (n.id === id ? { ...n, text: editText } : n)));
      setEditingId(null);
      setEditText('');
      toast.success('Note updated');
    } catch (error) {
      toast.error('Failed to update note');
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await deleteNote(id, sessionId);
      setNotes(notes.filter((n) => n.id !== id));
      toast.success('Note deleted');
    } catch (error) {
      toast.error('Failed to delete note');
    }
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditText(note.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading notes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Show add button at top right when there are notes */}
      {notes.length > 0 && !isAdding && (
        <div className="flex justify-end">
          <Button
            onClick={() => setIsAdding(true)}
            size="sm"
            className="bg-gradient-primary hover:opacity-90"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Note
          </Button>
        </div>
      )}

      {isAdding && (
        <div className="border border-border rounded-lg p-3 space-y-2 bg-muted/30">
          <div className="text-xs text-muted-foreground">
            At {formatTime(currentTime)}
          </div>
          <Textarea
            placeholder="Enter your note..."
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
            className="min-h-[80px] bg-background"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsAdding(false);
                setNewNoteText('');
              }}
            >
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
            <Button size="sm" onClick={handleAddNote} className="bg-gradient-primary">
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
          </div>
        </div>
      )}

      <ScrollArea className="h-[320px] pr-4">
        <div className="space-y-3">
          {notes.length === 0 && !isAdding ? (
            /* Show centered Add Note button when no notes exist */
            <div className="flex items-center justify-center py-12">
              <Button
                onClick={() => setIsAdding(true)}
                size="lg"
                className="bg-gradient-primary hover:opacity-90"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Your First Note
              </Button>
            </div>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                className="border border-border rounded-lg p-3 bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-xs font-mono text-primary hover:text-accent hover:bg-transparent"
                    onClick={() => onSeek(note.timeInSeconds)}
                  >
                    {note.timestamp}
                  </Button>
                  {editingId !== note.id && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => startEdit(note)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteNote(note.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>

                {editingId === note.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="min-h-[60px] bg-background"
                    />
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={cancelEdit}>
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleEditNote(note.id)}
                        className="bg-gradient-primary"
                      >
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-foreground">{note.text}</p>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default NotesTab;
