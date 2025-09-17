import { apiService } from './api-service'
import type { GameState } from '@/types'

class GameApi {
  async getGame(gameId: string): Promise<GameState> {
    return apiService.get<GameState>(`/game/${gameId}`)
  }

  async getAllGames(): Promise<GameState[]> {
    return apiService.get<GameState[]>('/game')
  }
}

export const gameApi = new GameApi()
