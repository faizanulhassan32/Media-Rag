"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { Note } from "@/lib/types"

export function NotesView({ videoId, initialNotes }: { videoId: string; initialNotes: Note[] }) {
  const [notes, setNotes] = useState<Note[]>(initialNotes || [])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<{ timestamp: string; text: string }>({ timestamp: "", text: "" })

  function reset() {
    setForm({ timestamp: "", text: "" })
    setEditingId(null)
  }

  function createNote() {
    if (!form.text.trim()) return
    const newNote: Note = {
      id: Date.now().toString(),
      timestamp: form.timestamp || null,
      text: form.text,
      created_at: new Date().toISOString()
    }
    setNotes(prev => [...prev, newNote])
    reset()
  }

  function updateNote(id: string) {
    setNotes(prev => prev.map(note =>
      note.id === id
        ? { ...note, timestamp: form.timestamp || null, text: form.text }
        : note
    ))
    reset()
  }

  function deleteNote(id: string) {
    setNotes(prev => prev.filter(note => note.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3">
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
        <div className="flex justify-end">
          {editingId ? (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={reset}>
                Cancel
              </Button>
              <Button onClick={() => updateNote(editingId)}>Save changes</Button>
            </div>
          ) : (
            <Button onClick={createNote}>Add note</Button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {notes.map((n) => (
          <div key={n.id} className="rounded-md border p-3">
            <div className="flex items-center justify-between mb-2">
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
            <p className="leading-relaxed">{n.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
