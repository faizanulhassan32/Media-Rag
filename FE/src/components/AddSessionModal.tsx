import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, Link as LinkIcon, X } from 'lucide-react';
import { toast } from 'sonner';
import { createSession, Session } from '@/services/apis';

interface AddSessionModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (session: Session) => void;
  availableCategories?: string[];
}

const AddSessionModal = ({ open, onClose, onSuccess, availableCategories = [] }: AddSessionModalProps) => {
  const [title, setTitle] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [customCategory, setCustomCategory] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [youtubeLink, setYoutubeLink] = useState('');
  const [uploadType, setUploadType] = useState<'file' | 'youtube'>('file');
  const [loading, setLoading] = useState(false);

  const categories = availableCategories;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setYoutubeLink('');
    }
  };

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

    if (uploadType === 'file' && !file) {
      toast.error('Please select a file to upload');
      return;
    }

    if (uploadType === 'youtube' && !youtubeLink.trim()) {
      toast.error('Please enter a YouTube link');
      return;
    }

    setLoading(true);
    try {
      const newSession = await createSession({
        title,
        categories: selectedCategories,
        file: uploadType === 'file' ? file! : undefined,
        youtubeUrl: uploadType === 'youtube' ? youtubeLink : undefined,
      });
      toast.success('Session created successfully!');
      onSuccess(newSession);
      handleClose();
    } catch (error) {
      toast.error('Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setSelectedCategories([]);
    setCustomCategory('');
    setFile(null);
    setYoutubeLink('');
    setUploadType('file');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl">Add New Session</DialogTitle>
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

          {/* Upload Type Toggle */}
          <div className="space-y-3">
            <Label>Upload Method</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={uploadType === 'file' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setUploadType('file')}
              >
                <Upload className="h-4 w-4 mr-2" />
                File Upload
              </Button>
              <Button
                type="button"
                variant={uploadType === 'youtube' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setUploadType('youtube')}
              >
                <LinkIcon className="h-4 w-4 mr-2" />
                YouTube Link
              </Button>
            </div>
          </div>

          {/* File Upload */}
          {uploadType === 'file' && (
            <div className="space-y-2">
              <Label htmlFor="file">Video/Audio File</Label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                <input
                  id="file"
                  type="file"
                  accept="video/*,audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="file" className="cursor-pointer">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  {file ? (
                    <p className="text-sm text-foreground">{file.name}</p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        MP4, MP3, WAV, or other media files
                      </p>
                    </>
                  )}
                </label>
              </div>
            </div>
          )}

          {/* YouTube Link */}
          {uploadType === 'youtube' && (
            <div className="space-y-2">
              <Label htmlFor="youtube">YouTube Link</Label>
              <Input
                id="youtube"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeLink}
                onChange={(e) => setYoutubeLink(e.target.value)}
                className="bg-muted border-border"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-primary hover:opacity-90"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Session'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSessionModal;
