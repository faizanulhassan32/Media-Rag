"use client"

import { useEffect, useState } from "react"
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
import { Onboarding } from "@/components/dashboard/onboarding"

function AppContent() {
  const { token, logout } = useAuth()
  const { mutate } = useSWRConfig()
  const [selectedSession, setSelectedSession] = useState<string | null>(null)

  // Reset selection when token changes (login/logout)
  useEffect(() => {
    setSelectedSession(null)
  }, [token])

  // Fetch user's sessions
  const { data: sessions, isLoading } = useSWR(
    token ? ["/sessions", token] : null,
    () => apis.listSessions(),
    { revalidateOnFocus: true },
  )

  if (!token) {
    return <AuthPanel />
  }

  // Show loading state while fetching sessions
  if (isLoading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-primary font-semibold">VR</span>
          </div>
          <p className="text-muted-foreground">Loading your sessions...</p>
        </div>
      </div>
    )
  }

  // Show onboarding if no sessions exist
  if (sessions && sessions.length === 0) {
    return (
      <Onboarding
        onSessionCreated={() => {
          // Refresh sessions list
          mutate(["/sessions", token])
        }}
      />
    )
  }

  // Show main dashboard when we have sessions or while loading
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
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 grid grid-cols-1 lg:grid-cols-[280px_1fr_420px] gap-6">
        {/* Sidebar: user sessions */}
        <aside className="bg-card rounded-lg border">
          <div className="p-4">
            <h2 className="text-sm font-medium">Your Sessions</h2>
          </div>
          <Separator />
          <ScrollArea className="h-[calc(100dvh-220px)]">
            <div className="p-2">
              {isLoading ? (
                <div className="text-center text-muted-foreground py-8">
                  Loading sessions...
                </div>
              ) : sessions && sessions.length > 0 ? (
                <div className="space-y-1">
                  {sessions.map((session: any) => (
                    <button
                      key={session.id}
                      onClick={() => setSelectedSession(session.id)}
                      className={cn(
                        "w-full text-left p-3 rounded-lg transition-colors hover:bg-muted/50",
                        selectedSession === session.id && "bg-primary/10 border border-primary/20"
                      )}
                    >
                      <h3 className="font-medium text-sm mb-1">{session.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {new Date(session.created_at).toLocaleDateString()}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No sessions yet
                </div>
              )}
            </div>
          </ScrollArea>
        </aside>

        {/* Left pane: player + transcript/notes */}
        <section className={cn("bg-card rounded-lg border min-h-[70dvh]")}>
          {selectedSession ? (
            <VideoPane videoId={selectedSession} />
          ) : (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center text-muted-foreground max-w-md">
                <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium mb-2">Select a session to view</h3>
                <p className="text-sm">
                  Choose any session from the left to see the video, timestamps, notes, and start chatting with the assistant.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Right pane: chat */}
        <aside className="bg-card rounded-lg border min-h-[70dvh]">
          {selectedSession ? (
            <ChatPane videoId={selectedSession} />
          ) : (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center text-muted-foreground max-w-md">
                <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium mb-2">Assistant</h3>
                <p className="text-sm">
                  Select a session to start asking questions about your videos.
                </p>
              </div>
            </div>
          )}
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
