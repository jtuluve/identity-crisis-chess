import { apiService } from './api-service'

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

class MatchmakingApi {
  async getQueueStatus(): Promise<QueueStatus> {
    return apiService.get<QueueStatus>('/matchmaking/queue/status')
  }

  async joinQueue(data: JoinQueueRequest): Promise<JoinQueueResponse> {
    return apiService.post<JoinQueueResponse>('/matchmaking/queue/join', data)
  }

  async leaveQueue(): Promise<{ success: boolean; message: string }> {
    return apiService.delete<{ success: boolean; message: string }>('/matchmaking/queue/leave')
  }
}

export const matchmakingApi = new MatchmakingApi()
