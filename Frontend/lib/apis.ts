// For login/signup we DO NOT make network calls now; we only console.log the payload and return a stub shape.
"use client"

import { api } from "./api"
import type { ChatMessage, ChatSession, Note, User, VideoDetail, VideoSummary } from "./types"

// Auth
export const apis = {
  // Auth: NO network for now. Only log inputs, return stub token/user so UI can proceed.
  async signupUser(payload: {
    first_name: string
    last_name: string
    email: string
    password: string
    phone?: string
  }): Promise<{ token: string; user: User }> {
    console.log("[v0] signupUser called with:", payload)
    // Return a stub so the app can continue; replace with real API call later.
    return {
      token: "dev-signup-token",
      user: {
        id: "dev-user-id",
        email: payload.email,
        first_name: payload.first_name,
        last_name: payload.last_name,
        phone: payload.phone,
      },
    }
  },

  async loginUser(payload: { email: string; password: string }): Promise<{ token: string; user: User }> {
    console.log("[v0] loginUser called with:", payload)
    // Return a stub so the app can continue; replace with real API call later.
    return {
      token: "dev-login-token",
      user: {
        id: "dev-user-id",
        email: payload.email,
      },
    }
  },

  // Sessions
  async createUserSession(_userId: string): Promise<{ id: string; created_at: string }> {
    // For now, just log; replace with real call e.g., await api.post("/sessions", { user_id: _userId })
    console.log("[v0] createUserSession called for user:", _userId)
    return { id: "dev-session-id", created_at: new Date().toISOString() }
  },

  // Videos
  async listVideos(): Promise<VideoSummary[]> {
    return api.get("/videos")
  },

  async getVideo(videoId: string): Promise<VideoDetail> {
    return api.get(`/videos/${videoId}`)
  },

  async uploadMedia(args: { title?: string; isUrl: boolean; url?: string; file?: File | null }) {
    if (args.isUrl) {
      if (!args.url) throw new Error("URL is required when isUrl is true")
      return api.post("/videos/youtube", { url: args.url, title: args.title })
    }
    // file upload
    if (!args.file) throw new Error("File is required when isUrl is false")
    const form = new FormData()
    form.append("file", args.file)
    if (args.title) form.append("title", String(args.title))
    return api.postForm("/videos/upload", form)
  },

  // Notes
  async getNotes(videoId: string): Promise<{ notes: Note[] }> {
    return api.get(`/videos/${videoId}/notes`)
  },

  async createNote(videoId: string, payload: { timestamp: string | null; text: string }): Promise<{ id: string }> {
    return api.post(`/videos/${videoId}/notes`, payload)
  },

  async updateNote(videoId: string, noteId: string, payload: { timestamp: string | null; text: string }) {
    return api.patch(`/videos/${videoId}/notes/${noteId}`, payload)
  },

  async deleteNote(videoId: string, noteId: string) {
    return api.del(`/videos/${videoId}/notes/${noteId}`)
  },

  // Chat
  async getChatSessionForVideo(videoId: string): Promise<ChatSession | null> {
    return api.get(`/videos/${videoId}/chat/session`)
  },

  async createChatSessionForVideo(videoId: string, payload: { reset?: boolean }): Promise<ChatSession> {
    return api.post(`/videos/${videoId}/chat/sessions`, payload || {})
  },

  async listChatMessages(chatId: string): Promise<ChatMessage[]> {
    return api.get(`/chat/${chatId}/messages`)
  },

  async sendChatMessage(chatId: string, payload: { content: string }) {
    return api.post(`/chat/${chatId}/messages`, payload)
  },
}
