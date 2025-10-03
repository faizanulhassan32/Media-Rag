"use client"

import type React from "react"

import useSWR, { useSWRConfig } from "swr"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { apis } from "@/lib/apis"
import type { ChatMessage, ChatSession } from "@/lib/types"
import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"

export function ChatPane({ videoId }: { videoId: string | null }) {
  const { mutate } = useSWRConfig()
  const [input, setInput] = useState("")

  const { data: session, isLoading: loadingSession } = useSWR<ChatSession | null>(
    videoId ? ["/videos/:id/chat/session", videoId] : null,
    ([, id]) => apis.getChatSessionForVideo(id),
    { revalidateOnFocus: true },
  )

  const { data: messages, isLoading: loadingMessages } = useSWR<ChatMessage[]>(
    session?.id ? ["/chat/:id/messages", session.id] : null,
    ([, id]) => apis.listChatMessages(id),
  )

  if (!videoId) {
    return <div className="p-6 text-sm text-muted-foreground">Select a session to start chatting.</div>
  }

  async function ensureSession() {
    if (!session) {
      const s = await apis.createChatSessionForVideo(videoId as string, { reset: false })
      await mutate(["/videos/:id/chat/session", videoId], s, false)
      return s
    }
    return session
  }

  async function onSend(e: React.FormEvent) {
    e.preventDefault()
    const s = await ensureSession()
    if (!input.trim()) return
    const content = input.trim()
    setInput("")

    // optimistic update
    const key = ["/chat/:id/messages", s.id] as const
    const prev = messages || []
    await mutate(
      key,
      [...prev, { id: `tmp-${Date.now()}`, role: "user", content, created_at: new Date().toISOString() }],
      false,
    )

    try {
      await apis.sendChatMessage(s.id, { content })
      await mutate(key)
    } catch (err) {
      await mutate(key, prev, false)
    }
  }

  async function newChat() {
    await apis.createChatSessionForVideo(videoId as string, { reset: true })
    await mutate(["/videos/:id/chat/session", videoId])
  }

  return (
    <div className="flex h-full flex-col">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Assistant</h3>
            <p className="text-xs text-muted-foreground">Ask anything about this video</p>
          </div>
          <Button variant="secondary" onClick={newChat}>
            New chat
          </Button>
        </div>
      </div>
      <Separator />
      <div className="flex-1">
        <ScrollArea className="h-[calc(100%-140px)]">
          <div className="px-4 py-3 grid gap-3">
            {loadingSession || loadingMessages ? (
              <>
                <Skeleton className="h-16 rounded-md" />
                <Skeleton className="h-12 rounded-md" />
              </>
            ) : messages?.length ? (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === "user"
                      ? "ml-auto max-w-[80%] rounded-lg bg-primary text-primary-foreground px-3 py-2"
                      : "mr-auto max-w-[80%] rounded-lg bg-muted px-3 py-2"
                  }
                >
                  <div className="text-xs opacity-80 mb-1">{m.role === "user" ? "You" : "Assistant"}</div>
                  <div className="leading-relaxed text-sm whitespace-pre-wrap">{m.content}</div>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground">No messages yet. Start by asking a question.</div>
            )}
          </div>
        </ScrollArea>
      </div>
      <Separator />
      <form onSubmit={onSend} className="p-3 flex items-center gap-2">
        <Input placeholder="Ask about this video…" value={input} onChange={(e) => setInput(e.target.value)} />
        <Button type="submit">Send</Button>
      </form>
    </div>
  )
}
