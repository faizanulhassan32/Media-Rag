"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import type { VideoSummary } from "@/lib/types"

export function VideoList({
  videos,
  isLoading,
  selectedVideoId,
}: {
  videos: VideoSummary[]
  isLoading: boolean
  selectedVideoId: string | null
}) {
  if (isLoading) {
    return (
      <div className="grid gap-2 p-2">
        <Skeleton className="h-10 rounded-md" />
        <Skeleton className="h-10 rounded-md" />
        <Skeleton className="h-10 rounded-md" />
      </div>
    )
  }

  if (!videos?.length) {
    return <div className="p-4 text-sm text-muted-foreground">No sessions yet. Upload your first video or link.</div>
  }

  return (
    <ul className="grid">
      {videos.map((v) => {
        const url = `/?v=${encodeURIComponent(v.id)}`
        const active = selectedVideoId === v.id
        return (
          <li key={v.id}>
            <Link
              className={cn(
                "block rounded-md px-3 py-2 text-sm hover:bg-muted transition-colors",
                active && "bg-primary/10 text-primary hover:bg-primary/15",
              )}
              href={url}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{v.title || v.source_name || "Untitled session"}</span>
                <span className="text-xs text-muted-foreground">{v.duration_display || ""}</span>
              </div>
              {v.source_type === "youtube" ? (
                <div className="text-xs text-muted-foreground">YouTube</div>
              ) : (
                <div className="text-xs text-muted-foreground uppercase">{v.media_type || "video"}</div>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
