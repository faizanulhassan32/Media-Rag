"use client"

import type React from "react"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { User } from "@/lib/types"

type AuthCtx = {
  token: string | null
  user: User | null
  login: (token: string, user: User) => void
  logout: () => void
}

const Context = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const t = window.localStorage.getItem("auth:token")
    const u = window.localStorage.getItem("auth:user")
    if (t) setToken(t)
    if (u) setUser(JSON.parse(u))
  }, [])

  const value = useMemo<AuthCtx>(
    () => ({
      token,
      user,
      login: (t, u) => {
        window.localStorage.setItem("auth:token", t)
        window.localStorage.setItem("auth:user", JSON.stringify(u))
        setToken(t)
        setUser(u)
      },
      logout: () => {
        window.localStorage.removeItem("auth:token")
        window.localStorage.removeItem("auth:user")
        setToken(null)
        setUser(null)
      },
    }),
    [token, user],
  )

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useAuth() {
  const ctx = useContext(Context)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
