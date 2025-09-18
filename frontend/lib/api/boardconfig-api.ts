import { apiService } from './api-service'

interface BoardConfigData {
  name: string;
  description?: string;
  initialState: string;
  roleOverride: string;
}

export interface BoardConfig extends BoardConfigData {
    id: string;
    createdAt: string;
}

class BoardConfigApi {
  async createBoardConfig(data: BoardConfigData): Promise<{ id: string }> {
    return apiService.post<{ id: string }>('/boardconfig', data)
  }

  async getMyBoardConfigs(): Promise<BoardConfig[]> {
    return apiService.get<BoardConfig[]>('/boardconfig/my-configs')
  }
}

export const boardConfigApi = new BoardConfigApi()
