"use client"

import useSWR, { useSWRConfig } from "swr"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { apis } from "@/lib/apis"
import type { Note } from "@/lib/types"
import { Separator } from "@/components/ui/separator"

export function NotesView({ videoId, initialNotes }: { videoId: string; initialNotes: Note[] }) {
  const { mutate } = useSWRConfig()
  const { data } = useSWR<{ notes: Note[] }>(["/videos/:id/notes", videoId], ([, id]) => apis.getNotes(id), {
    fallbackData: { notes: initialNotes || [] },
  })
  const notes = data?.notes ?? []

  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<{ timestamp: string; text: string }>({ timestamp: "", text: "" })

  function reset() {
    setForm({ timestamp: "", text: "" })
    setEditingId(null)
  }

  async function createNote() {
    if (!form.text.trim()) return
    await apis.createNote(videoId, { timestamp: form.timestamp || null, text: form.text })
    reset()
    mutate(["/videos/:id/notes", videoId])
  }

  async function updateNote(id: string) {
    await apis.updateNote(videoId, id, { timestamp: form.timestamp || null, text: form.text })
    reset()
    mutate(["/videos/:id/notes", videoId])
  }

  async function deleteNote(id: string) {
    await apis.deleteNote(videoId, id)
    mutate(["/videos/:id/notes", videoId])
  }

  return (
    <div className="p-2">
      <div className="rounded-md border p-3">
        <div className="grid gap-2">
          <Input
            placeholder="Timestamp (e.g. 03:42)"
            value={form.timestamp}
            onChange={(e) => setForm((f) => ({ ...f, timestamp: e.target.value }))}
          />
          <Textarea
            placeholder="Write a note for this moment…"
            value={form.text}
            onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            {editingId ? (
              <>
                <Button variant="secondary" onClick={reset}>
                  Cancel
                </Button>
                <Button onClick={() => updateNote(editingId)}>Save changes</Button>
              </>
            ) : (
              <Button onClick={createNote}>Add note</Button>
            )}
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      <ul className="grid gap-2">
        {notes.map((n) => (
          <li key={n.id} className="rounded-md border p-3">
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">{n.timestamp || "No timestamp"}</div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditingId(n.id)
                    setForm({ timestamp: n.timestamp || "", text: n.text })
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deleteNote(n.id)}>
                  Delete
                </Button>
              </div>
            </div>
            <p className="mt-2 leading-relaxed">{n.text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
