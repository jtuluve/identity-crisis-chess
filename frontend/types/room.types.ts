// frontend/types/room.types.ts
import { User } from './user.types';
import { BoardConfig } from './user.types'; // Import BoardConfig from user.types

/**
 * Room types for real-time gameplay
 */

export interface RoomPlayer {
  id: string;
  userId: string;
  user: User; // Include full user details
  roomId: string;
  joinedAt: Date | string;
  ready: boolean; // Add ready status
}

export interface Room {
  id: string; // Changed from roomId to id
  name: string;
  maxPlayers: number;
  createdAt: Date | string;
  boardConfigId?: string;
  boardConfig?: BoardConfig; // Optional board config details
  players: RoomPlayer[]; // Use RoomPlayer interface
}

export interface CreateRoomRequest {
  name: string;
  maxPlayers: number;
  boardConfigId?: string; // Optional custom board config ID
}

// No longer need CreateRoomResponse as the backend returns Room directly

export interface JoinRoomRequest {
  roomId: string;
}

export interface RoomMessage {
  id: string;
  roomId: string;
  userId: string;
  user?: User;
  message: string;
  timestamp: Date | string;
}

// Socket event types for rooms - these will need to be updated based on gateway emits
export interface RoomSocketEvents {
  'createRoom': (data: CreateRoomRequest) => void;
  'joinRoom': (roomId: string) => void;
  'leaveRoom': (roomId: string) => void;
  'getRooms': () => void;
  'getRoom': (roomId: string) => void;
  'setReady': (data: { roomId: string; ready: boolean }) => void;

  // Events emitted from server
  'roomCreated': (room: Room) => void;
  'roomJoined': (room: Room) => void;
  'roomLeft': (room: Room) => void;
  'room-update': (room: Room) => void; // Generic room update
  'rooms-list-updated': (rooms?: Room[]) => void; // For lobby updates
  'roomDetails': (room: Room) => void; // For single room details
  'game-start': (data: { gameId: string; players: { white: { id: string; username: string }; black: { id: string; username: string } } }) => void;
  'error': (message: string) => void;
  'readyStatusUpdated': (room: Room) => void;
}