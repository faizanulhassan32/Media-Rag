import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { Session } from '@/services/apis';

interface EditSessionModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (session: Session) => void;
  session: Session;
  availableCategories?: string[];
}

const EditSessionModal = ({ open, onClose, onSuccess, session, availableCategories = [] }: EditSessionModalProps) => {
  const [title, setTitle] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [customCategory, setCustomCategory] = useState('');

  const categories = availableCategories;

  useEffect(() => {
    if (session) {
      setTitle(session.title);
      setSelectedCategories(session.categories);
    }
  }, [session]);

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const addCustomCategory = () => {
    const trimmed = customCategory.trim();
    if (trimmed && !selectedCategories.includes(trimmed)) {
      setSelectedCategories([...selectedCategories, trimmed]);
      setCustomCategory('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a session title');
      return;
    }

    if (selectedCategories.length === 0) {
      toast.error('Please select at least one category');
      return;
    }

    // Close modal immediately and trigger update
    const updatedSession = {
      ...session,
      title,
      categories: selectedCategories,
    };
    onClose(); // Close modal first
    onSuccess(updatedSession); // Then trigger the update
  };

  const handleClose = () => {
    setTitle('');
    setSelectedCategories([]);
    setCustomCategory('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Session</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Session Title</Label>
            <Input
              id="title"
              placeholder="Enter session title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-muted border-border"
            />
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <Label>Categories (select one or more)</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={selectedCategories.includes(category) ? 'default' : 'outline'}
                  className={`cursor-pointer transition-all ${
                    selectedCategories.includes(category)
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'hover:border-primary'
                  }`}
                  onClick={() => toggleCategory(category)}
                >
                  {category}
                </Badge>
              ))}
            </div>

            {/* Selected Categories with Remove */}
            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                <span className="text-sm text-muted-foreground mr-2">Selected:</span>
                {selectedCategories.map((category) => (
                  <Badge
                    key={category}
                    className="bg-accent text-accent-foreground"
                  >
                    {category}
                    <X
                      className="h-3 w-3 ml-1 cursor-pointer"
                      onClick={() => toggleCategory(category)}
                    />
                  </Badge>
                ))}
              </div>
            )}

            {/* Custom Category Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Add custom category"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomCategory();
                  }
                }}
                className="bg-muted border-border"
              />
              <Button
                type="button"
                variant="outline"
                onClick={addCustomCategory}
                disabled={!customCategory.trim()}
              >
                Add
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-primary hover:opacity-90"
            >
              Update Session
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditSessionModal;