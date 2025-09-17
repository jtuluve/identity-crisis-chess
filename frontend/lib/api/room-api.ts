import { apiService } from './api-service'

export interface Room {
  roomId: string
  createdBy: string
}

export interface CreateRoomResponse {
  success: boolean
  data: Room
}

class RoomApi {
  async createRoom(): Promise<CreateRoomResponse> {
    return apiService.get<CreateRoomResponse>('/room/newroom')
  }
}

export const roomApi = new RoomApi()
