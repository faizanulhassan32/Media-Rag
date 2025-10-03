"use client"

import { useEffect } from "react"
import { AuthProvider, useAuth } from "@/context/auth-context"
import { Button } from "@/components/ui/button"
import { UploadDialog } from "@/components/uploader/upload-dialog"
import { VideoPane } from "@/components/video/video-pane"
import { ChatPane } from "@/components/chat/chat-pane"
import { useSWRConfig } from "swr"
import useSWR from "swr"
import { apis } from "@/lib/apis"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { AuthPanel } from "@/components/auth/auth-panel"
import { VideoList } from "@/components/dashboard/video-list"
import type { VideoSummary } from "@/lib/types"

function AppContent() {
  const { token, logout } = useAuth()
  const { mutate } = useSWRConfig()

  // Fetch user's videos list
  const { data: videos, isLoading } = useSWR<VideoSummary[]>(
    token ? ["/videos", token] : null,
    () => apis.listVideos(),
    { revalidateOnFocus: true },
  )

  // Selected video id in URL (client-side only)
  const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null
  const selectedVideoId = params?.get("v") || (videos && videos[0]?.id) || null
  useEffect(() => {
    if (!params || !videos?.length) return
    if (!params.get("v") && videos?.[0]?.id) {
      const search = new URLSearchParams(window.location.search)
      search.set("v", videos[0].id)
      const url = `${window.location.pathname}?${search.toString()}`
      window.history.replaceState({}, "", url)
    }
  }, [videos])

  if (!token) {
    return <AuthPanel />
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-semibold">VR</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-balance">Video Insights</h1>
              <p className="text-muted-foreground text-xs">
                Upload, explore transcripts, take notes, and ask questions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <UploadDialog
              onUploaded={() => {
                // refresh videos list
                mutate(["/videos", token])
              }}
            />
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 grid grid-cols-1 lg:grid-cols-[280px_1fr_420px] gap-6">
        {/* Sidebar: user videos */}
        <aside className="bg-card rounded-lg border">
          <div className="p-4">
            <h2 className="text-sm font-medium">Your Sessions</h2>
          </div>
          <Separator />
          <ScrollArea className="h-[calc(100dvh-220px)]">
            <div className="p-2">
              <VideoList videos={videos || []} isLoading={isLoading} selectedVideoId={selectedVideoId} />
            </div>
          </ScrollArea>
        </aside>

        {/* Left pane: player + transcript/notes */}
        <section className={cn("bg-card rounded-lg border min-h-[70dvh]")}>
          <VideoPane videoId={selectedVideoId} />
        </section>

        {/* Right pane: chat */}
        <aside className="bg-card rounded-lg border min-h-[70dvh]">
          <ChatPane videoId={selectedVideoId} />
        </aside>
      </main>
    </div>
  )
}

export default function Page() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
