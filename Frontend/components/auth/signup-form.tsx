"use client"

import type React from "react"

import { useState } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context"
import { apis } from "@/lib/apis"
import { useToast } from "@/hooks/use-toast"

export function SignupForm({ onSwitch }: { onSwitch: () => void }) {
  const { toast } = useToast()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [phone, setPhone] = useState("")

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await apis.signupUser({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        phone,
      })
      // Don't auto-login, redirect to login screen instead
      toast({ 
        title: "Account created successfully!", 
        description: "Your account has been created. Please sign in.",
        duration: 2000,
      })
      
      // Switch to login immediately
      onSwitch()
      
      // Clear form immediately
      setFirstName("")
      setLastName("")
      setEmail("")
      setPassword("")
      setPhone("")
    } catch (err: any) {
      toast({ 
        title: "Sign up failed", 
        description: err?.message || "Try again", 
        variant: "destructive",
        duration: 2000,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
      </div>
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
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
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
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </div>
    </form>
  )
}
