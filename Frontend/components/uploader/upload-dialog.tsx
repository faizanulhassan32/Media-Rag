"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/context/auth-context"
import { apis } from "@/lib/apis"
import { useToast } from "@/hooks/use-toast"

export function UploadDialog({ onUploaded }: { onUploaded: () => void }) {
  const { token } = useAuth()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [title, setTitle] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!token) return
    setLoading(true)
    try {
      const file = fileRef.current?.files?.[0] || null
      const isUrl = !!youtubeUrl.trim()
      await apis.uploadMedia({
        title: title || undefined,
        isUrl,
        url: isUrl ? youtubeUrl.trim() : undefined,
        file: !isUrl ? file : undefined,
      })
      toast({ title: "Upload started", description: "We are processing your media now." })
      setOpen(false)
      setYoutubeUrl("")
      setTitle("")
      if (fileRef.current) fileRef.current.value = ""
      onUploaded()
    } catch (err: any) {
      toast({ title: "Upload failed", description: err?.message || "Try again.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">New upload</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload media or provide a YouTube link</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label>Title (optional)</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Session name…" />
          </div>
          <div className="grid gap-2">
            <Label>File (video/audio)</Label>
            <Input ref={fileRef} type="file" accept="video/*,audio/*" />
          </div>
          <div className="grid gap-2">
            <Label>YouTube URL (optional)</Label>
            <Input
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=…"
            />
            <p className="text-xs text-muted-foreground">Provide either a file or a YouTube link.</p>
          </div>
          <div className="grid gap-2">
            <Label>Notes (optional)</Label>
            <Textarea placeholder="Describe the content to help you recognize it later…" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Uploading…" : "Upload"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
