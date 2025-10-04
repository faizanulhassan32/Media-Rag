"use client"

import useSWR from "swr"
import { useState } from "react"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TranscriptView } from "@/components/transcript/transcript-view"
import { NotesView } from "@/components/notes/notes-view"
import { apis } from "@/lib/apis"
import type { VideoDetail } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"

export function VideoPane({ videoId }: { videoId: string | null }) {
  const { data, isLoading } = useSWR(videoId ? [`/sessions/${videoId}`, videoId] : null, ([, id]) =>
    apis.getSessionDetails(id),
  )

  const [activeTab, setActiveTab] = useState<"transcript" | "notes">("transcript")

  // Function to seek video to timestamp
  const seekToTimestamp = (timestamp: string) => {
    // Convert timestamp (MM:SS or HH:MM:SS) to seconds
    const parts = timestamp.split(':').map(Number)
    let seconds = 0
    if (parts.length === 3) {
      seconds = parts[0] * 3600 + parts[1] * 60 + parts[2]
    } else if (parts.length === 2) {
      seconds = parts[0] * 60 + parts[1]
    }

    // For YouTube videos, we can't directly control them due to iframe restrictions
    // For regular videos, we can seek
    const videoElement = document.querySelector('video') as HTMLVideoElement
    if (videoElement) {
      videoElement.currentTime = seconds
    }
  }

  if (!videoId) {
    return <div className="p-6 text-sm text-muted-foreground">Select or upload a session to get started.</div>
  }

  if (isLoading || !data) {
    return (
      <div className="p-6 grid gap-4">
        <Skeleton className="h-[240px] rounded-md" />
        <Skeleton className="h-10 rounded-md" />
        <Skeleton className="h-[260px] rounded-md" />
      </div>
    )
  }

  const media = data.media
  const isYouTube = media?.source_type === "url" && media?.youtube_id
  const isAudio = media?.media_type === "audio"

  return (
    <div className="flex flex-col h-full">
      <div className="p-4">
        {isYouTube ? (
          <div className="aspect-video w-full overflow-hidden rounded-md border bg-black">
            <iframe
              className="h-full w-full rounded-[5px]"
              src={`https://www.youtube.com/embed/${media.youtube_id}`}
              title={data.title || "YouTube video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : isAudio ? (
          <div className="rounded-md border p-4">
            <div className="mb-3 text-sm text-muted-foreground">Audio preview</div>
            <audio controls className="w-full">
              <source src={media?.source_url} />
              Your browser does not support the audio element.
            </audio>
          </div>
        ) : media?.source_url ? (
          <div className="aspect-video w-full overflow-hidden rounded-md border bg-black p-1">
            <video
              src={media.source_url}
              controls
              className="h-full w-full rounded-[3px] object-cover"
              crossOrigin="anonymous"
            />
          </div>
        ) : (
          <div className="aspect-video w-full overflow-hidden rounded-md border bg-muted/30 flex items-center justify-center">
            <div className="text-center p-6 max-w-md">
              <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <svg className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-sm font-medium mb-2">Video not available</h3>
              <p className="text-xs text-muted-foreground">
                The video file could not be loaded. This might be due to processing issues or an unsupported format.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tab buttons */}
      <div className="px-4 mb-6">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setActiveTab("transcript")}
            className={`px-4 py-3 text-sm font-medium rounded-md border transition-colors ${
              activeTab === "transcript"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            Transcript
          </button>
          <button
            onClick={() => setActiveTab("notes")}
            className={`px-4 py-3 text-sm font-medium rounded-md border transition-colors ${
              activeTab === "notes"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            Notes
          </button>
        </div>
      </div>

      <Separator />

      <div className="flex-1 px-4 pb-4 pt-6 overflow-hidden">
        {activeTab === "transcript" ? (
          <ScrollArea className="h-full">
            {media?.transcription ? (
              <div className="space-y-6">
                {Array.isArray(media.transcription) ? (
                  // New structured format
                  media.transcription.map((segment: any, index: number) => (
                    <div key={index} className="group relative pl-4 border-l-2 border-primary/20 hover:border-primary/40 transition-colors">
                      <div className="flex items-start gap-4">
                        <button
                          onClick={() => seekToTimestamp(segment.timestamp)}
                          className="flex-shrink-0 mt-0.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 border border-primary/20 hover:border-primary/30 rounded-full text-primary font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 11H13m-3 3h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 14H13m-3 3h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 17H13" />
                          </svg>
                          {segment.timestamp}
                        </button>
                        <div className="flex-1 min-w-0">
                          {segment.speaker && (
                            <div className="mb-2">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-accent/40 text-accent-foreground rounded-md text-xs font-medium">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {segment.speaker}
                              </span>
                            </div>
                          )}
                          <p className="text-foreground/90 leading-relaxed text-sm group-hover:text-foreground transition-colors">
                            {segment.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  // Fallback for old string format
                  <div className="whitespace-pre-wrap text-sm">
                    {media.transcription}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 px-6">
                <div className="h-12 w-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <svg className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-sm font-medium mb-2">No transcription available</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  The video hasn't been transcribed yet. Transcription is usually processed automatically after upload, but may take some time for longer videos.
                </p>
              </div>
            )}
          </ScrollArea>
        ) : (
          <ScrollArea className="h-full">
            <NotesView videoId={data.id} initialNotes={data.notes} />
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
