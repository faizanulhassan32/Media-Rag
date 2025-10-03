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
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Sessions will appear here once implemented
                </div>
              )}
            </div>
          </ScrollArea>
        </aside>

        {/* Left pane: player + transcript/notes */}
        <section className={cn("bg-card rounded-lg border min-h-[70dvh]")}>
          <div className="p-8 text-center text-muted-foreground">
            <h3 className="text-lg font-medium mb-2">Welcome to your dashboard!</h3>
            <p>Upload your first video to get started.</p>
          </div>
        </section>

        {/* Right pane: chat */}
        <aside className="bg-card rounded-lg border min-h-[70dvh]">
          <div className="p-8 text-center text-muted-foreground">
            <h3 className="text-lg font-medium mb-2">Assistant</h3>
            <p>Ask anything about your videos</p>
          </div>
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
