// frontend/lib/api/room-api.ts
import { apiService } from "./api-service";
import { Room, CreateRoomRequest } from "../../types/room.types";

export const roomApi = {
  createRoom: async (createRoomRequest: CreateRoomRequest): Promise<Room> => {
    return apiService.post<Room>("/room", createRoomRequest);
  },

  joinRoom: async (roomId: string): Promise<Room> => {
    return apiService.post<Room>(`/room/${roomId}/join`);
  },

  leaveRoom: async (roomId: string): Promise<Room> => {
    return apiService.delete<Room>(`/room/${roomId}/leave`);
  },

  getRoom: async (roomId: string): Promise<Room> => {
    return apiService.get<Room>(`/room/${roomId}`);
  },

  getRooms: async (): Promise<Room[]> => {
    return apiService.get<Room[]>("/room");
  },
};