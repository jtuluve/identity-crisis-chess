"use client"

import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { socketService } from '@/lib/socket/socket-service'

export interface GameMove {
  from: string
  to: string
  player: string
  timestamp: string
  boardState: string
  turn: 'WHITE' | 'BLACK'
}

export interface ChatMessage {
  userId: string
  message: string
  timestamp: string
}

export interface MoveError {
  message: string
  gameId: string
}

interface UseGameSocketReturn {
  socket: Socket | null
  isConnected: boolean
  joinGame: (gameId: string) => void
  leaveGame: (gameId: string) => void
  makeMove: (gameId: string, from: string, to: string) => void
  sendChatMessage: (gameId: string, message: string) => void
}

export function useGameSocket(
  onMoveMade?: (move: GameMove) => void,
  onChatMessage?: (message: ChatMessage) => void,
  onMoveError?: (error: MoveError) => void,
  onUserJoined?: (data: { userId: string }) => void,
  onUserLeft?: (data: { userId: string }) => void,
): UseGameSocketReturn {
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Get game socket
    const socket = socketService.getGameSocket()
    socketRef.current = socket

    // Connection events
    const handleConnect = () => {
      setIsConnected(true)
    }

    const handleDisconnect = () => {
      setIsConnected(false)
    }

    // Game events
    const handleMoveMade = (move: GameMove) => {
      onMoveMade?.(move)
    }

    const handleChatMessage = (message: ChatMessage) => {
      onChatMessage?.(message)
    }

    const handleMoveError = (error: MoveError) => {
      onMoveError?.(error)
    }

    const handleUserJoined = (data: { userId: string }) => {
      onUserJoined?.(data)
    }

    const handleUserLeft = (data: { userId: string }) => {
      onUserLeft?.(data)
    }

    // Set up event listeners
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('move-made', handleMoveMade)
    socket.on('chat-message', handleChatMessage)
    socket.on('move-error', handleMoveError)
    socket.on('user-joined', handleUserJoined)
    socket.on('user-left', handleUserLeft)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('move-made', handleMoveMade)
      socket.off('chat-message', handleChatMessage)
      socket.off('move-error', handleMoveError)
      socket.off('user-joined', handleUserJoined)
      socket.off('user-left', handleUserLeft)
    }
  }, [onMoveMade, onChatMessage, onMoveError, onUserJoined, onUserLeft])

  const joinGame = (gameId: string) => {
    socketRef.current?.emit('join-game', gameId)
  }

  const leaveGame = (gameId: string) => {
    socketRef.current?.emit('leave-game', gameId)
  }

  const makeMove = (gameId: string, from: string, to: string) => {
    socketRef.current?.emit('make-move', { gameId, from, to })
  }

  const sendChatMessage = (gameId: string, message: string) => {
    socketRef.current?.emit('chat', { gameId, message })
  }

  return {
    socket: socketRef.current,
    isConnected,
    joinGame,
    leaveGame,
    makeMove,
    sendChatMessage,
  }
}
