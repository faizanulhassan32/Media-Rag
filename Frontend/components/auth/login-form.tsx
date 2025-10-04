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
      login(res.token, res.user)
      toast({ 
        title: "Sign in successful!", 
        description: "Welcome back.",
        duration: 2000,
      })
    } catch (err: any) {
      toast({ 
        title: "Sign in failed", 
        description: "Invalid email or password.", 
        variant: "destructive",
        duration: 2000,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <div className="flex justify-center">
        <Button type="submit" disabled={loading} className="mt-2 w-auto px-8">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </div>
    </form>
  )
}
