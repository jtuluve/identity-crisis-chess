import { User } from './user.types'
import { Game } from './game.types'

/**
 * Room types for real-time gameplay
 */

export interface Room {
  roomId: string
  createdBy: string
  createdByUser?: User
  players: User[]
  maxPlayers: number
  currentGame?: Game
  createdAt: Date | string
}

export interface CreateRoomRequest {
  maxPlayers?: number
}

export interface CreateRoomResponse {
  success: boolean
  data: Room
}

export interface JoinRoomRequest {
  roomId: string
}

export interface RoomMessage {
  id: string
  roomId: string
  userId: string
  user?: User
  message: string
  timestamp: Date | string
}

// Socket event types for rooms
export interface RoomSocketEvents {
  'room:join': (data: { roomId: string }) => void
  'room:leave': (data: { roomId: string }) => void
  'room:message': (data: { message: string }) => void
  'room:playerJoined': (data: { user: User }) => void
  'room:playerLeft': (data: { userId: string }) => void
  'room:messageReceived': (data: RoomMessage) => void
}
