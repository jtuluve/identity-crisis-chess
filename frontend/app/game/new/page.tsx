"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function NewGamePage() {
  const router = useRouter()

  useEffect(() => {
    // Generate a random game ID and redirect
    const gameId = Math.random().toString(36).substring(2, 15)
    router.push(`/game/${gameId}`)
  }, [router])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Creating new game...</p>
      </div>
    </div>
  )
}
