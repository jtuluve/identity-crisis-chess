// frontend/types/user.types.ts

/**
 * User types matching the Prisma User model
 */

export interface User {
  id: string
  username: string
  name?: string
  email: string
  password?: string // Only for internal use, never sent from API
  createdAt: Date | string
}

export interface PublicUser {
  id: string
  username: string
  name?: string
  createdAt: Date | string
}

// Enums matching backend
export enum GameStatus {
  ONGOING = "ONGOING",
  CHECKMATE = "CHECKMATE",
  STALEMATE = "STALEMATE",
  DRAW = "DRAW",
  RESIGNED = "RESIGNED",
}

export enum Turn {
  WHITE = "WHITE",
  BLACK = "BLACK",
}

export interface BoardConfig {
  id: string;
  name: string;
  description?: string;
  createdAt: Date | string;
  createdById: string;
  initialState: string;
  roleOverride: string;
  private: boolean;
  timeLimit: number;
}

export interface Game {
  id: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  status: GameStatus;
  boardConfigId?: string;
  boardConfig?: BoardConfig;
  playerGames: { user: { username: string } }[];
}

export interface PlayerGame {
  id: string;
  userId: string;
  color: Turn;
  gameId: string;
  game: Game;
}

export interface UserProfile {
  id: string;
  username: string;
  name?: string;
  email: string;
  createdAt: Date | string;
  playerGames: PlayerGame[];
  boardConfigs: BoardConfig[];
}