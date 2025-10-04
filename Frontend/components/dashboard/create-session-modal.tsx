"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { apis } from "@/lib/apis"
import { useToast } from "@/hooks/use-toast"
import { Upload, Link, FileAudio } from "lucide-react"

interface CreateSessionModalProps {
  onSessionCreated: () => void
  children: React.ReactNode
}

export function CreateSessionModal({ onSessionCreated, children }: CreateSessionModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState("")
  const [inputType, setInputType] = useState<"media" | "url" | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState("")
  const { toast } = useToast()

  const resetForm = () => {
    setTitle("")
    setInputType(null)
    setFile(null)
    setUrl("")
  }

  const handleCreateSession = async () => {
    if (!title.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your session",
        variant: "destructive",
      })
      return
    }

    if (!inputType) {
      toast({
        title: "Input type required",
        description: "Please select whether you want to upload media or paste a URL",
        variant: "destructive",
      })
      return
    }

    if (inputType === "media" && !file) {
      toast({
        title: "File required",
        description: "Please select a media file to upload",
        variant: "destructive",
      })
      return
    }

    if (inputType === "url" && !url.trim()) {
      toast({
        title: "URL required",
        description: "Please enter a YouTube URL",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const payload = {
        title: title.trim(),
        media_type: inputType === 'media' ? 'file' as const : 'url' as const,
        ...(inputType === 'media' && file ? { file } : {}),
        ...(inputType === 'url' ? { url: url.trim() } : {})
      }
      
      await apis.createSession(payload)
      
      toast({
        title: "Session created!",
        description: `"${title}" session is ready.`,
        duration: 2000,
      })
      setOpen(false)
      resetForm()
      onSessionCreated()
    } catch (error: any) {
      toast({
        title: "Failed to create session",
        description: error?.message || "Please try again",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (loading) return // Don't allow file changes while creating
    
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Check if it's a valid media file
      const validTypes = [
        'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm',
        'audio/mp3', 'audio/wav', 'audio/flac', 'audio/aac', 'audio/ogg', 'audio/m4a'
      ]
      
      if (validTypes.includes(selectedFile.type)) {
        setFile(selectedFile)
      } else {
        toast({
          title: "Invalid file type",
          description: "Please select a valid video or audio file",
          variant: "destructive",
        })
        e.target.value = ""
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle>Create New Session</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Session Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Session Title <span className="text-red-500">*</span></Label>
            <Input
              id="title"
              placeholder="e.g., Marketing Strategy Meeting, Lecture Notes, etc."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              disabled={loading}
            />
          </div>

          {/* Input Type Selection */}
          <div className="space-y-3">
            <Label>What would you like to add? <span className="text-red-500">*</span></Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Card
                className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                  inputType === "media"
                    ? "ring-2 ring-primary bg-primary/5"
                    : "hover:bg-muted/50"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={() => !loading && setInputType("media")}
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                    <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">Upload Media</h3>
                    <p className="text-xs text-muted-foreground">
                      Video or audio files from your device
                    </p>
                  </div>
                </div>
              </Card>

              <Card
                className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                  inputType === "url"
                    ? "ring-2 ring-primary bg-primary/5"
                    : "hover:bg-muted/50"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={() => !loading && setInputType("url")}
              >
                <div className="flex flex-col items-center text-center space-y-2">
                  <div className="h-12 w-12 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <Link className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">YouTube URL</h3>
                    <p className="text-xs text-muted-foreground">
                      Paste a YouTube video link
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* File Upload Section */}
          {inputType === "media" && (
            <div className="space-y-2">
              <Label htmlFor="file">Select Media File <span className="text-red-500">*</span></Label>
              <div className={`border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 ${loading ? "opacity-50 cursor-not-allowed" : ""}`}>
                <div className="text-center space-y-2">
                  <Upload className={`h-8 w-8 mx-auto ${loading ? "text-muted-foreground/50" : "text-muted-foreground"}`} />
                  <div>
                    <label htmlFor="file" className={loading ? "cursor-not-allowed" : "cursor-pointer"}>
                      <span className={`text-sm font-medium hover:underline ${loading ? "text-muted-foreground cursor-not-allowed" : "text-primary"}`}>
                        Click to upload
                      </span>
                      <span className="text-sm text-muted-foreground"> or drag and drop</span>
                    </label>
                    <input
                      id="file"
                      type="file"
                      className="hidden"
                      accept="video/*,audio/*"
                      onChange={handleFileChange}
                      disabled={loading}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Supports video (MP4, AVI, MOV, etc.) and audio (MP3, WAV, etc.) files
                  </p>
                  {file && (
                    <div className="mt-2 p-2 bg-muted rounded text-sm">
                      <span className="font-medium">Selected:</span> {file.name}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* URL Input Section */}
          {inputType === "url" && (
            <div className="space-y-2">
              <Label htmlFor="url">YouTube URL <span className="text-red-500">*</span></Label>
              <Input
                id="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={loading}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false)
                resetForm()
              }}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCreateSession} 
              disabled={loading || !title.trim() || !inputType || (inputType === "media" && !file) || (inputType === "url" && !url.trim())}
            >
              {loading ? "Creating..." : "Create Session"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}