"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LoginForm } from "./login-form"
import { SignupForm } from "./signup-form"
import { Separator } from "@/components/ui/separator"

export function AuthPanel() {
  const [mode, setMode] = useState<"signin" | "signup">("signin")

  return (
    <div
      className="min-h-dvh bg-background"
      style={{
        // subtle radial background to avoid plain white, using tokens
        backgroundImage:
          "radial-gradient(1200px 600px at 10% -10%, hsl(from var(--color-primary) h s l / 0.08), transparent 60%), radial-gradient(800px 400px at 100% 10%, hsl(from var(--color-accent) h s l / 0.08), transparent 60%)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-10 grid gap-8 lg:grid-cols-2">
        {/* Left: auth card with sliding forms */}
        <div className="flex items-center justify-center">
          <Card className="w-full max-w-md overflow-hidden border shadow-sm bg-card/95 backdrop-blur">
            <div className="p-6 pb-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
                <div className="text-xs text-muted-foreground">
                  {mode === "signin" ? "No account?" : "Already have an account?"}
                </div>
              </div>
            </div>
            <Separator />
            <div className="relative h-[480px] w-full">
              {/* Sliding rail */}
              <div
                className="absolute inset-0 flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(${mode === "signin" ? "0%" : "-100%"})` }}
              >
                <div className="w-full shrink-0 p-6">
                  <LoginForm onSwitch={() => setMode("signup")} />
                </div>
                <div className="w-full shrink-0 p-6">
                  <SignupForm onSwitch={() => setMode("signin")} />
                </div>
              </div>
            </div>

            <Separator />
            <div className="p-4 flex items-center justify-between gap-2">
              <Button
                variant="ghost"
                className="text-primary"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              >
                {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right: information about the platform */}
        <div className="flex items-center">
          <div className="w-full">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-primary text-xs">
              <span>Video Insights Platform</span>
              <Separator orientation="vertical" className="h-4" />
              <span>Transcribe • Notes • Chat</span>
            </div>

            <h1 className="text-pretty text-4xl font-semibold leading-tight mb-4">
              Turn your videos into searchable, actionable knowledge
            </h1>
            <p className="text-muted-foreground leading-relaxed max-w-prose">
              Upload any video or audio, or paste a YouTube link. We transcribe with timestamps and speakers, let you
              add precise notes, and enable focused Q&amp;A with a video-aware assistant. Everything lives per session
              with transcripts, notes, and chat history.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border bg-card p-4">
                <div className="text-sm font-medium">What you can do</div>
                <ul className="mt-3 text-sm text-muted-foreground grid gap-2">
                  <li className="rounded-md bg-primary/5 px-3 py-2">Upload audio/video or add YouTube links</li>
                  <li className="rounded-md bg-primary/5 px-3 py-2">View transcripts with timestamps & speakers</li>
                  <li className="rounded-md bg-primary/5 px-3 py-2">Create, edit, and delete notes per moment</li>
                  <li className="rounded-md bg-primary/5 px-3 py-2">Ask questions with a context-aware assistant</li>
                </ul>
              </div>

              <div className="rounded-lg border bg-card p-4">
                <div className="text-sm font-medium">Why it’s helpful</div>
                <ul className="mt-3 text-sm text-muted-foreground grid gap-2">
                  <li className="rounded-md bg-accent/20 px-3 py-2">Find moments fast with structured transcripts</li>
                  <li className="rounded-md bg-accent/20 px-3 py-2">Keep everything per video: notes + chat</li>
                  <li className="rounded-md bg-accent/20 px-3 py-2">Sharpen insights without rewatching everything</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
