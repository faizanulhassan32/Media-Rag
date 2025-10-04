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
      className="min-h-screen bg-background flex items-center justify-center"
      style={{
        // subtle radial background to avoid plain white, using tokens
        backgroundImage:
          "radial-gradient(1200px 600px at 10% -10%, hsl(from var(--color-primary) h s l / 0.08), transparent 60%), radial-gradient(800px 400px at 100% 10%, hsl(from var(--color-accent) h s l / 0.08), transparent 60%)",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 grid gap-6 lg:grid-cols-2">
        {/* Left: auth card with sliding forms */}
        <div className="flex items-center justify-center">
          <Card className="w-full max-w-sm overflow-hidden border shadow-sm bg-card/95 backdrop-blur">
            <div className="px-4 pt-4 pb-1">
              <div className="text-center mb-4">
                <h2 className="text-lg font-semibold">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
              </div>
              <div className={`relative w-full ${mode === "signin" ? "h-[180px]" : "h-[360px]"}`}>
                {/* Sliding rail */}
                <div
                  className="absolute inset-0 flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(${mode === "signin" ? "0%" : "-100%"})` }}
                >
                  <div className="w-full shrink-0 p-4">
                    <LoginForm onSwitch={() => setMode("signup")} />
                  </div>
                  <div className="w-full shrink-0 p-4">
                    <SignupForm onSwitch={() => setMode("signin")} />
                  </div>
                </div>
              </div>
              <div className={`flex justify-center ${mode === "signin" ? "mt-6" : "-mt-4"}`}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-foreground hover:bg-transparent hover:text-foreground cursor-pointer"
                  onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                >
                  {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right: information about the platform */}
        <div className="flex items-center">
          <div className="w-full">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-primary text-xs">
              <span>Video Insights Platform</span>
              <Separator orientation="vertical" className="h-3" />
              <span>Transcribe • Notes • Chat</span>
            </div>

            <h1 className="text-pretty text-2xl font-semibold leading-tight mb-3">
              Transform videos into actionable insights with AI-powered analysis
            </h1>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border bg-card p-3">
                <div className="text-sm font-medium mb-2 flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Powerful Features
                </div>
                <ul className="text-xs text-muted-foreground grid gap-1">
                  <li className="rounded-md bg-primary/5 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-primary rounded-full"></span>
                    Upload videos or paste YouTube URLs instantly
                  </li>
                  <li className="rounded-md bg-primary/5 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-primary rounded-full"></span>
                    AI-generated transcripts with speaker identification
                  </li>
                  <li className="rounded-md bg-primary/5 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-primary rounded-full"></span>
                    Timestamped notes for precise moment tracking
                  </li>
                  <li className="rounded-md bg-primary/5 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-primary rounded-full"></span>
                    Intelligent chat assistant for content exploration
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border bg-card p-3">
                <div className="text-sm font-medium mb-2 flex items-center gap-2">
                  <svg className="w-4 h-4 text-accent-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Why Choose Us
                </div>
                <ul className="text-xs text-muted-foreground grid gap-1">
                  <li className="rounded-md bg-accent/20 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-accent-foreground rounded-full"></span>
                    Skip to any moment with clickable timestamps
                  </li>
                  <li className="rounded-md bg-accent/20 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-accent-foreground rounded-full"></span>
                    Centralized workspace: transcripts, notes & chat
                  </li>
                  <li className="rounded-md bg-accent/20 px-2 py-1 flex items-center gap-2">
                    <span className="w-1 h-1 bg-accent-foreground rounded-full"></span>
                    Extract key insights without re-watching hours of content
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
