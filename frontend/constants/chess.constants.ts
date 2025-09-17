import { Turn, PieceType } from '@/types'

/**
 * Chess piece Unicode symbols
 */
export const PIECE_SYMBOLS: Record<Turn, Record<PieceType, string>> = {
  [Turn.WHITE]: {
    [PieceType.k]: "♔",
    [PieceType.q]: "♕",
    [PieceType.r]: "♖",
    [PieceType.b]: "♗",
    [PieceType.n]: "♘",
    [PieceType.p]: "♙",
  },
  [Turn.BLACK]: {
    [PieceType.k]: "♚",
    [PieceType.q]: "♛",
    [PieceType.r]: "♜",
    [PieceType.b]: "♝",
    [PieceType.n]: "♞",
    [PieceType.p]: "♟",
  },
}

/**
 * Default chess board configuration
 */
export const DEFAULT_CHESS_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

/**
 * Chess board dimensions
 */
export const STANDARD_BOARD_SIZE = 8
export const EXTENDED_BOARD_SIZE = 15

/**
 * Game time limits (in minutes)
 */
export const DEFAULT_TIME_LIMIT = 10
export const QUICK_GAME_TIME_LIMIT = 5
export const STANDARD_GAME_TIME_LIMIT = 10
export const LONG_GAME_TIME_LIMIT = 30
