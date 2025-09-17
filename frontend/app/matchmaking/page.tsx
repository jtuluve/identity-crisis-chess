"use client"

import { Navigation } from "@/components/navigation"
import { MatchmakingInterface } from "@/components/matchmaking-interface"

export default function MatchmakingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4">Find a Match</h1>
            <p className="text-muted-foreground">
              Join the matchmaking queue to find opponents and start playing immediately
            </p>
          </div>
          
          <MatchmakingInterface />
        </div>
      </main>
    </div>
  )
}
