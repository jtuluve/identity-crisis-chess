import { apiService } from './api-service'

export interface GameState {
  id: string
  whitePlayerId: string
  blackPlayerId: string
  turn: 'WHITE' | 'BLACK'
  status: 'WAITING' | 'IN_PROGRESS' | 'FINISHED'
  boardState: string
  createdAt: string
  updatedAt: string
  moves?: Move[]
  players?: {
    white: { username: string; id: string }
    black: { username: string; id: string }
  }
}

export interface Move {
  id: string
  gameId: string
  playerId: string
  from: string
  to: string
  notation: string
  boardState: string
  timestamp: string
}

class GameApi {
  async getGame(gameId: string): Promise<GameState> {
    return apiService.get<GameState>(`/game/${gameId}`)
  }

  async getAllGames(): Promise<GameState[]> {
    return apiService.get<GameState[]>('/game')
  }
}

export const gameApi = new GameApi()
