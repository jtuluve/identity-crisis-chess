"use client"

import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { socketService } from '@/lib/socket/socket-service'

export interface Player {
  id: string
  userId: string
  username: string
  ready: boolean
}

export interface Room {
  id: string
  boardConfigId: string
  players: Player[]
}

export interface GameStart {
  gameId: string
  players: {
    white: { id: string; username: string }
    black: { id: string; username: string }
  }
}

interface UseRoomSocketReturn {
  socket: Socket | null
  isConnected: boolean
  joinRoom: (roomId: string, boardConfigId: string) => void
  leaveRoom: (roomId: string) => void
  setReady: (roomId: string, ready: boolean) => void
}

export function useRoomSocket(
  onRoomUpdate?: (room: Room) => void,
  onRoomFull?: (roomId: string) => void,
  onGameStart?: (gameStart: GameStart) => void,
): UseRoomSocketReturn {
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Get room socket
    const socket = socketService.getRoomSocket()
    socketRef.current = socket

    // Connection events
    const handleConnect = () => {
      setIsConnected(true)
    }

    const handleDisconnect = () => {
      setIsConnected(false)
    }

    // Room events
    const handleRoomUpdate = (room: Room) => {
      onRoomUpdate?.(room)
    }

    const handleRoomFull = (roomId: string) => {
      onRoomFull?.(roomId)
    }

    const handleGameStart = (gameStart: GameStart) => {
      onGameStart?.(gameStart)
    }

    // Set up event listeners
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('room-update', handleRoomUpdate)
    socket.on('room-full', handleRoomFull)
    socket.on('game-start', handleGameStart)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('room-update', handleRoomUpdate)
      socket.off('room-full', handleRoomFull)
      socket.off('game-start', handleGameStart)
    }
  }, [onRoomUpdate, onRoomFull, onGameStart])

  const joinRoom = (roomId: string, boardConfigId: string) => {
    socketRef.current?.emit('join-room', { roomId, boardConfigId })
  }

  const leaveRoom = (roomId: string) => {
    socketRef.current?.emit('leave-room', roomId)
  }

  const setReady = (roomId: string, ready: boolean) => {
    socketRef.current?.emit('set-ready', { roomId, ready })
  }

  return {
    socket: socketRef.current,
    isConnected,
    joinRoom,
    leaveRoom,
    setReady,
  }
}
