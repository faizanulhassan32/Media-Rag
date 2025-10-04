"use client"

import { api } from "./api"
import type { User } from "./types"

export const apis = {
  async signupUser(payload: {
    first_name: string
    last_name: string
    email: string
    password: string
    phone?: string
  }): Promise<{ token: string; user: User }> {
    return api.post("/auth/signup", payload)
  },

  async loginUser(payload: { email: string; password: string }): Promise<{ token: string; user: User }> {
    return api.post("/auth/login", payload)
  },

  // Sessions
  async listSessions(): Promise<any[]> {
    return api.get("/sessions")
  },

  async getSessionDetails(sessionId: string): Promise<any> {
    return api.get(`/sessions/${sessionId}`)
  },

  async deleteSession(sessionId: string): Promise<void> {
    return api.del(`/sessions/${sessionId}`)
  },

  async createSession(payload: { 
    title: string; 
    media_type: 'file' | 'url'; 
    file?: File; 
    url?: string 
  }): Promise<{ id: string; title: string; media_url: string; media_type: string; created_at: string }> {
    const formData = new FormData()
    formData.append('title', payload.title)
    formData.append('media_type', payload.media_type)
    
    if (payload.media_type === 'file' && payload.file) {
      formData.append('file', payload.file)
    } else if (payload.media_type === 'url' && payload.url) {
      formData.append('url', payload.url)
    }
    
    return api.postForm("/sessions", formData)
  },
}
