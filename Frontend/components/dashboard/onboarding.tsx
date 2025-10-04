"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/context/auth-context"
import { CreateSessionModal } from "./create-session-modal"
import { Play, Upload, MessageSquare, FileText } from "lucide-react"

interface OnboardingProps {
  onSessionCreated: () => void
}

export function Onboarding({ onSessionCreated }: OnboardingProps) {
  const { logout } = useAuth()

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-balance">VidWise</h1>
          </div>
          <Button variant="secondary" onClick={logout}>
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 py-8">
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 text-center hover:scale-105 transition-transform duration-200 cursor-pointer">
            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-2">
              <Upload className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-sm mb-0.5">Upload Videos</h3>
            <p className="text-xs text-muted-foreground">
              Upload video files or paste YouTube links to get started
            </p>
          </Card>

          <Card className="p-4 text-center hover:scale-105 transition-transform duration-200 cursor-pointer">
            <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-2">
              <Play className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-sm mb-0.5">View Transcripts</h3>
            <p className="text-xs text-muted-foreground">
              Get accurate transcripts with timestamps and speaker identification
            </p>
          </Card>

          <Card className="p-4 text-center hover:scale-105 transition-transform duration-200 cursor-pointer">
            <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center mx-auto mb-2">
              <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold text-sm mb-0.5">Take Notes</h3>
            <p className="text-xs text-muted-foreground">
              Add timestamped notes and organize your thoughts as you watch
            </p>
          </Card>

          <Card className="p-4 text-center hover:scale-105 transition-transform duration-200 cursor-pointer">
            <div className="h-10 w-10 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center mx-auto mb-2">
              <MessageSquare className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="font-semibold text-sm mb-0.5">Ask Questions</h3>
            <p className="text-xs text-muted-foreground">
              Chat with an AI assistant that knows your video content
            </p>
          </Card>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-sm mb-3 text-center">Quick Start Guide</h3>
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div className="space-y-2">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="text-xs font-bold text-primary">1</span>
              </div>
              <p className="text-xs text-muted-foreground">Click "Create My First Session" to start</p>
            </div>
            <div className="space-y-2">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="text-xs font-bold text-primary">2</span>
              </div>
              <p className="text-xs text-muted-foreground">Upload a video or paste a YouTube link</p>
            </div>
            <div className="space-y-2">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <span className="text-xs font-bold text-primary">3</span>
              </div>
              <p className="text-xs text-muted-foreground">Explore transcripts, notes, and AI chat</p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <CreateSessionModal onSessionCreated={onSessionCreated}>
            <Button size="default">
              Create My First Session
            </Button>
          </CreateSessionModal>
        </div>
      </main>
    </div>
  )
}