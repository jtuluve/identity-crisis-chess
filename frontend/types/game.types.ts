import { User } from './user.types'
import { Turn, GameStatus, Move } from './chess.types'

/**
 * Game types matching Prisma models
 */

// PlayerGame matching Prisma model
export interface PlayerGame {
  id: string
  userId: string
  user?: User
  color: Turn
  gameId: string
}

// BoardConfig matching Prisma model
export interface BoardConfig {
  id: string
  name: string
  createdAt: Date | string
  createdById: string
  createdBy?: User
  initialState: string
  roleOverride: string
  private: boolean
  timeLimit: number // in minutes
}

// Game matching Prisma model
export interface Game {
  id: string
  createdAt: Date | string
  updatedAt: Date | string
  status: GameStatus
  boardConfigId?: string
  boardConfig?: BoardConfig
  boardState: string
  moves?: Move[]
  playerGames?: PlayerGame[]
}

// Extended game state for frontend use
export interface GameState extends Game {
  whitePlayerId?: string
  blackPlayerId?: string
  turn: Turn
  players?: {
    white: { username: string; id: string }
    black: { username: string; id: string }
  }
}

// Game creation and update types
export interface CreateGameRequest {
  boardConfigId?: string
}

export interface JoinGameRequest {
  gameId: string
}

// Custom board configuration
export interface CustomPieceDefinition {
  symbol: string
  moves: string[]
}

export interface CustomBoardConfig {
  name: string
  size: number
  pieces: Record<string, CustomPieceDefinition>
  initialBoard: string[][]
}
