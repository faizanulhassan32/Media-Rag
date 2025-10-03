"use client"

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

async function request(path: string, init?: RequestInit) {
  const url = `${BASE}${path}`
  const headers = new Headers(init?.headers || {})
  if (!headers.has("Content-Type") && !(init?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }
  const token = typeof window !== "undefined" ? window.localStorage.getItem("auth:token") : null
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const res = await fetch(url, { ...init, headers })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    try {
      const errorData = JSON.parse(text)
      // Extract the actual error message string from the response
      const errorMessage = errorData.error || errorData.message || text || res.statusText
      throw new Error(errorMessage)
    } catch (parseError) {
      // If JSON parsing fails, throw the raw text
      throw new Error(text || res.statusText)
    }
  }
  const contentType = res.headers.get("content-type") || ""
  if (contentType.includes("application/json")) {
    return res.json()
  }
  return res.text()
}

export const api = {
  get: (path: string) => request(path, { method: "GET" }),
  post: (path: string, body: any) =>
    request(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  postForm: (path: string, form: FormData) =>
    request(path, {
      method: "POST",
      body: form,
    }),
  patch: (path: string, body: any) => request(path, { method: "PATCH", body: JSON.stringify(body) }),
  del: (path: string) => request(path, { method: "DELETE" }),
}
