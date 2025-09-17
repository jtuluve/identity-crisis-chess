import { User } from './user.types'

/**
 * Matchmaking types for queue system
 */

export interface QueueStatus {
  playersInQueue: number
  averageWaitTime: number
  yourPosition?: number | null
  isInQueue?: boolean
}

export interface MatchFound {
  matchFound: true
  gameId: string
  players: {
    white: { username: string; id: string }
    black: { username: string; id: string }
  }
}

export interface QueueJoined {
  matchFound: false
  position: number
  message: string
}

export type JoinQueueResponse = MatchFound | QueueJoined

export interface JoinQueueRequest {
  boardConfigId?: string
  socketId: string
}

export interface LeaveQueueResponse {
  success: boolean
  message: string
}

// Socket event types for matchmaking
export interface MatchmakingSocketEvents {
  'matchmaking:joinQueue': (data: JoinQueueRequest) => void
  'matchmaking:leaveQueue': () => void
  'matchmaking:queueUpdate': (data: QueueStatus) => void
  'matchmaking:matchFound': (data: MatchFound) => void
  'matchmaking:error': (data: { message: string }) => void
}
