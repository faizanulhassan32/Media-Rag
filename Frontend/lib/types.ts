export type User = {
  id: string
  email: string
  first_name?: string
  last_name?: string
  phone?: string
}

export type VideoSummary = {
  id: string
  title?: string
  source_type: "upload" | "youtube"
  source_name?: string
  duration_display?: string
  media_type?: "video" | "audio"
}

export type TranscriptItem = {
  start: number
  end: number
  speaker?: string
  text: string
}

export type Note = {
  id: string
  timestamp?: string | null
  text: string
  created_at: string
  updated_at?: string
}

export type VideoDetail = {
  id: string
  title?: string
  source_type: "upload" | "youtube"
  media_type: "video" | "audio"
  media_url: string
  youtube_id?: string
  transcript: TranscriptItem[]
  notes: Note[]
}

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  created_at: string
}

export type ChatSession = {
  id: string
  video_id: string
  created_at: string
}
