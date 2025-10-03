"use client"
import type { TranscriptItem } from "@/lib/types"

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0")
  return `${m}:${s}`
}

export function TranscriptView({
  items,
  onSeek,
}: {
  items: TranscriptItem[]
  onSeek?: (seconds: number) => void
}) {
  if (!items?.length) {
    return <div className="p-4 text-sm text-muted-foreground">No transcript available yet.</div>
  }

  return (
    <ol className="grid gap-2 pr-2">
      {items.map((t) => (
        <li key={`${t.start}-${t.end}`} className="rounded-md border p-3">
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onSeek?.(t.start)}
              className="inline-flex items-center rounded px-2 py-0.5 bg-primary/15 text-primary hover:bg-primary/20 transition-colors"
            >
              {formatTime(t.start)}
            </button>
            {t.speaker ? (
              <span className="inline-flex items-center rounded px-2 py-0.5 bg-accent/25 text-foreground/80">
                Speaker {t.speaker}
              </span>
            ) : null}
            <span className="ml-auto text-muted-foreground">{formatTime(t.end)}</span>
          </div>
          <p className="mt-2 leading-relaxed text-foreground/90">{t.text}</p>
        </li>
      ))}
    </ol>
  )
}
