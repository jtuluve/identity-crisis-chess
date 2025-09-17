"use client"

import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { socketService } from '@/lib/socket/socket-service'

export interface MatchFound {
  gameId: string
  yourColor: 'white' | 'black'
  opponent: {
    username: string
    color: 'white' | 'black'
  }
}

export interface QueueJoined {
  position: number
  message: string
}

export interface QueueUpdate {
  position: number
  playersInQueue: number
}

export interface QueueStatus {
  playersInQueue: number
  averageWaitTime: number
  yourPosition?: number
}

interface UseMatchmakingSocketReturn {
  socket: Socket | null
  isConnected: boolean
  joinQueue: (boardConfigId?: string) => void
  leaveQueue: () => void
  getQueueStatus: () => void
}

export function useMatchmakingSocket(
  onMatchFound?: (match: MatchFound) => void,
  onQueueJoined?: (data: QueueJoined) => void,
  onQueueUpdate?: (data: QueueUpdate) => void,
  onQueueLeft?: (data: { message: string }) => void,
  onQueueStatus?: (data: QueueStatus) => void,
  onQueueError?: (error: { message: string }) => void,
): UseMatchmakingSocketReturn {
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Get matchmaking socket
    const socket = socketService.getMatchmakingSocket()
    socketRef.current = socket

    // Connection events
    const handleConnect = () => {
      setIsConnected(true)
    }

    const handleDisconnect = () => {
      setIsConnected(false)
    }

    // Matchmaking events
    const handleMatchFound = (match: MatchFound) => {
      onMatchFound?.(match)
    }

    const handleQueueJoined = (data: QueueJoined) => {
      onQueueJoined?.(data)
    }

    const handleQueueUpdate = (data: QueueUpdate) => {
      onQueueUpdate?.(data)
    }

    const handleQueueLeft = (data: { message: string }) => {
      onQueueLeft?.(data)
    }

    const handleQueueStatus = (data: QueueStatus) => {
      onQueueStatus?.(data)
    }

    const handleQueueError = (error: { message: string }) => {
      onQueueError?.(error)
    }

    // Set up event listeners
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('match-found', handleMatchFound)
    socket.on('queue-joined', handleQueueJoined)
    socket.on('queue-update', handleQueueUpdate)
    socket.on('queue-left', handleQueueLeft)
    socket.on('queue-status', handleQueueStatus)
    socket.on('queue-error', handleQueueError)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('match-found', handleMatchFound)
      socket.off('queue-joined', handleQueueJoined)
      socket.off('queue-update', handleQueueUpdate)
      socket.off('queue-left', handleQueueLeft)
      socket.off('queue-status', handleQueueStatus)
      socket.off('queue-error', handleQueueError)
    }
  }, [onMatchFound, onQueueJoined, onQueueUpdate, onQueueLeft, onQueueStatus, onQueueError])

  const joinQueue = (boardConfigId?: string) => {
    socketRef.current?.emit('join-queue', { boardConfigId })
  }

  const leaveQueue = () => {
    socketRef.current?.emit('leave-queue')
  }

  const getQueueStatus = () => {
    socketRef.current?.emit('queue-status')
  }

  return {
    socket: socketRef.current,
    isConnected,
    joinQueue,
    leaveQueue,
    getQueueStatus,
  }
}
