"use client"

import type React from "react"

import { useState } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"
import { apis } from "@/lib/apis"
import { useToast } from "@/hooks/use-toast"

export function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const { toast } = useToast()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await apis.loginUser({ email, password })
      // Expecting { token, user } from the centralized stub for now
      login(res.token, res.user)
      toast({ title: "Signed in", description: "Welcome back!" })
    } catch (err: any) {
      toast({ title: "Sign in failed", description: err?.message || "Try again", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <Button type="submit" disabled={loading} className="mt-2">
        {loading ? "Signing in…" : "Sign in"}
      </Button>
      <Button type="button" variant="ghost" onClick={onSwitch} className="text-primary">
        Create an account
      </Button>
    </form>
  )
}
