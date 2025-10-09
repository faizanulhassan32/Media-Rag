import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, Link as LinkIcon, X } from 'lucide-react';
import { toast } from 'sonner';

interface CreateSessionData {
  title: string;
  categories: string[];
  file?: File;
  youtubeUrl?: string;
}

interface AddSessionModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (data: CreateSessionData) => void;
  availableCategories?: string[];
}

const AddSessionModal = ({ open, onClose, onSuccess, availableCategories = [] }: AddSessionModalProps) => {
  const [title, setTitle] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [customCategory, setCustomCategory] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [youtubeLink, setYoutubeLink] = useState('');
  const [uploadType, setUploadType] = useState<'file' | 'youtube'>('file');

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

    onSuccess({
      title,
      categories: selectedCategories,
      file: uploadType === 'file' ? file! : undefined,
      youtubeUrl: uploadType === 'youtube' ? youtubeLink : undefined,
    });
    handleClose();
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
      <DialogContent className="sm:max-w-[700px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-lg">Add New Session</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-3">
          {/* Two Column Layout */}
          <div className="grid grid-cols-2 gap-14">
            {/* Left Column - Session Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground border-b pb-1">Session Details</h3>
              
              {/* Title */}
              <div className="space-y-1">
                <Label htmlFor="title" className="text-sm">Session Title</Label>
                <Input
                  id="title"
                  placeholder="Enter session title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-muted border-border h-8"
                />
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <Label className="text-sm">Categories (select one or more)</Label>
                <div className="flex flex-wrap gap-1">
                  {categories.map((category) => (
                    <Badge
                      key={category}
                      variant={selectedCategories.includes(category) ? 'default' : 'outline'}
                      className={`cursor-pointer transition-all text-xs px-2 py-1 ${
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
                  <div className="flex flex-wrap gap-1 pt-2 border-t border-border">
                    <span className="text-xs text-muted-foreground mr-2">Selected:</span>
                    {selectedCategories.map((category) => (
                      <Badge
                        key={category}
                        className="bg-accent text-accent-foreground text-xs px-2 py-1"
                      >
                        {category}
                        <X
                          className="h-2 w-2 ml-1 cursor-pointer"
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
                    className="bg-muted border-border h-8 text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addCustomCategory}
                    disabled={!customCategory.trim()}
                    className="h-8 px-3 text-xs"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>

            {/* Right Column - Media Upload */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground border-b pb-1">Media Source</h3>
              
              {/* Upload Type Toggle */}
              <div className="space-y-2">
                <Label className="text-sm">Upload Method</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={uploadType === 'file' ? 'default' : 'outline'}
                    className="flex-1 h-8 text-xs"
                    onClick={() => setUploadType('file')}
                  >
                    <Upload className="h-3 w-3 mr-1" />
                    File Upload
                  </Button>
                  <Button
                    type="button"
                    variant={uploadType === 'youtube' ? 'default' : 'outline'}
                    className="flex-1 h-8 text-xs"
                    onClick={() => setUploadType('youtube')}
                  >
                    <LinkIcon className="h-3 w-3 mr-1" />
                    YouTube Link
                  </Button>
                </div>
              </div>

              {/* File Upload */}
              {uploadType === 'file' && (
                <div className="space-y-1">
                  <Label htmlFor="file" className="text-sm">Video/Audio File</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary transition-colors">
                    <input
                      id="file"
                      type="file"
                      accept="video/*,audio/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label htmlFor="file" className="cursor-pointer">
                      <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                      {file ? (
                        <p className="text-xs text-foreground">{file.name}</p>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground">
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
                <div className="space-y-1">
                  <Label htmlFor="youtube" className="text-sm">YouTube Link</Label>
                  <Input
                    id="youtube"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeLink}
                    onChange={(e) => setYoutubeLink(e.target.value)}
                    className="bg-muted border-border h-8 text-sm"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Actions - Full Width at Bottom */}
          <div className="flex gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 h-8 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-primary hover:opacity-90 h-8 text-xs"
            >
              Create Session
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSessionModal;
