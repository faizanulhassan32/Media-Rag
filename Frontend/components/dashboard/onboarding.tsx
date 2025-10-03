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
          <Button variant="secondary" onClick={logout}>
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Welcome to Video Insights!</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Transform your videos into searchable, actionable knowledge
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-4">
              <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold mb-2">Upload Videos</h3>
            <p className="text-sm text-muted-foreground">
              Upload video files or paste YouTube links to get started
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
              <Play className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold mb-2">View Transcripts</h3>
            <p className="text-sm text-muted-foreground">
              Get accurate transcripts with timestamps and speaker identification
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center mx-auto mb-4">
              <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold mb-2">Take Notes</h3>
            <p className="text-sm text-muted-foreground">
              Add timestamped notes and organize your thoughts as you watch
            </p>
          </Card>

          <Card className="p-6 text-center">
            <div className="h-12 w-12 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="font-semibold mb-2">Ask Questions</h3>
            <p className="text-sm text-muted-foreground">
              Chat with an AI assistant that knows your video content
            </p>
          </Card>
        </div>

        <div className="text-center">
          <Card className="p-8 max-w-md mx-auto">
            <h2 className="text-2xl font-semibold mb-4">Ready to get started?</h2>
            <p className="text-muted-foreground mb-6">
              Create your first session to begin uploading videos and taking notes.
            </p>
            <CreateSessionModal onSessionCreated={onSessionCreated}>
              <Button size="lg" className="w-full">
                Create My First Session
              </Button>
            </CreateSessionModal>
          </Card>
        </div>
      </main>
    </div>
  )
}