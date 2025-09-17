"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Users, Clock, Search, X, AlertCircle, CheckCircle, Gamepad2 } from "lucide-react"
import { useMatchmakingSocket } from "@/hooks/use-matchmaking-socket"
import { useAuth } from "@/lib/auth/auth-context"
import type { MatchFound, QueueJoined, QueueUpdate, QueueStatus } from "@/hooks/use-matchmaking-socket"

type QueueState = 'idle' | 'joining' | 'in-queue' | 'match-found'

export function MatchmakingInterface() {
  const [queueState, setQueueState] = useState<QueueState>('idle')
  const [queueInfo, setQueueInfo] = useState<QueueJoined | null>(null)
  const [matchInfo, setMatchInfo] = useState<MatchFound | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null)
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()

  const { 
    isConnected, 
    joinQueue, 
    leaveQueue, 
    getQueueStatus 
  } = useMatchmakingSocket(
    // onMatchFound
    (match: MatchFound) => {
      setMatchInfo(match)
      setQueueState('match-found')
      setError(null)
      
      // Redirect to game after a short delay
      setTimeout(() => {
        router.push(`/game/${match.gameId}`)
      }, 3000)
    },
    // onQueueJoined
    (data: QueueJoined) => {
      setQueueInfo(data)
      setQueueState('in-queue')
      setError(null)
    },
    // onQueueUpdate
    (data: QueueUpdate) => {
      if (queueInfo) {
        setQueueInfo({ ...queueInfo, position: data.position })
      }
      setQueueStatus(prev => prev ? { ...prev, playersInQueue: data.playersInQueue } : null)
    },
    // onQueueLeft
    (data) => {
      setQueueState('idle')
      setQueueInfo(null)
      setError(null)
    },
    // onQueueStatus
    (data: QueueStatus) => {
      setQueueStatus(data)
    },
    // onQueueError
    (error) => {
      setError(error.message)
      setQueueState('idle')
      setQueueInfo(null)
    }
  )

  useEffect(() => {
    if (isConnected) {
      getQueueStatus()
    }
  }, [isConnected, getQueueStatus])

  const handleJoinQueue = () => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    setQueueState('joining')
    setError(null)
    joinQueue() // Using default board config for now
  }

  const handleLeaveQueue = () => {
    leaveQueue()
  }

  if (!isAuthenticated) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
            <div>
              <h3 className="text-lg font-semibold">Sign In Required</h3>
              <p className="text-muted-foreground">
                You need to be signed in to join the matchmaking queue
              </p>
            </div>
            <Button onClick={() => router.push('/login')}>
              Sign In
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Queue Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Queue Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {queueStatus?.playersInQueue || 0}
              </div>
              <div className="text-sm text-muted-foreground">Players in Queue</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {queueStatus?.averageWaitTime || 0}s
              </div>
              <div className="text-sm text-muted-foreground">Average Wait Time</div>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected to matchmaking' : 'Connecting...'}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Queue States */}
      {queueState === 'idle' && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <Search className="h-12 w-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">Ready to Play?</h3>
                <p className="text-muted-foreground">
                  Join the queue to find an opponent and start playing
                </p>
              </div>
              <Button onClick={handleJoinQueue} size="lg" disabled={!isConnected}>
                <Search className="h-4 w-4 mr-2" />
                Find Match
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {queueState === 'joining' && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="animate-spin">
                <Search className="h-12 w-12 text-primary mx-auto" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Joining Queue...</h3>
                <p className="text-muted-foreground">
                  Setting up your matchmaking request
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {queueState === 'in-queue' && queueInfo && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="relative">
                <Clock className="h-12 w-12 text-primary mx-auto animate-pulse" />
                <Badge 
                  variant="secondary" 
                  className="absolute -top-2 -right-2 min-w-[24px] h-6 flex items-center justify-center"
                >
                  {queueInfo.position}
                </Badge>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Looking for Opponents...</h3>
                <p className="text-muted-foreground">
                  You are #{queueInfo.position} in queue
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  {queueInfo.message}
                </p>
              </div>
              
              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={handleLeaveQueue}>
                  <X className="h-4 w-4 mr-2" />
                  Leave Queue
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {queueState === 'match-found' && matchInfo && (
        <Card className="border-green-500">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-green-700">Match Found!</h3>
                <p className="text-muted-foreground">
                  Playing as <Badge variant={matchInfo.yourColor === 'white' ? 'default' : 'secondary'}>
                    {matchInfo.yourColor}
                  </Badge> against <strong>{matchInfo.opponent.username}</strong>
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Redirecting to game in a few seconds...
                </p>
              </div>
              
              <Button onClick={() => router.push(`/game/${matchInfo.gameId}`)}>
                <Gamepad2 className="h-4 w-4 mr-2" />
                Start Game Now
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
