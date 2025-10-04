"use client"

import useSWR from "swr"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
          <div className="aspect-video w-full overflow-hidden rounded-md border">
            <iframe
              className="h-full w-full"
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
          <video
            src={media.source_url}
            controls
            className="aspect-video w-full overflow-hidden rounded-md border"
            crossOrigin="anonymous"
          />
        ) : (
          <div className="aspect-video w-full overflow-hidden rounded-md border bg-muted flex items-center justify-center">
            <p className="text-muted-foreground">No media available</p>
          </div>
        )}
      </div>
      <Separator />
      <div className="px-4 pb-4">
        <Tabs defaultValue="transcript">
          <TabsList>
            <TabsTrigger value="transcript">Transcript</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="transcript" className="mt-4">
            <ScrollArea className="h-[42dvh]">
              {media?.transcription ? (
                <div className="whitespace-pre-wrap text-sm">
                  {media.transcription}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No transcript available
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="notes" className="mt-4">
            <ScrollArea className="h-[42dvh]">
              <NotesView videoId={data.id} initialNotes={data.notes} />
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
