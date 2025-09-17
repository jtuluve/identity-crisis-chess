export enum Turn {
  WHITE = 'WHITE',
  BLACK = 'BLACK'
}

export enum PieceType {
  p = 'p',  // pawn
  k = 'k',  // king
  n = 'n',  // knight
  b = 'b',  // bishop
  r = 'r',  // rook
  q = 'q'   // queen
}

export enum GameStatus {
  ONGOING = 'ONGOING',
  CHECKMATE = 'CHECKMATE',
  STALEMATE = 'STALEMATE',
  DRAW = 'DRAW',
  RESIGNED = 'RESIGNED'
}

// Legacy aliases for backward compatibility
export type PieceColor = Turn

// Chess piece interface
export interface ChessPiece {
  type: PieceType
  color: Turn
}

// Board position types
export interface Position {
  row: number
  col: number
}

export interface BoardSquare {
  position: Position
  piece: ChessPiece | null
}

// Move types matching Prisma Move model
export interface Move {
  id: string
  from: string
  to: string
  notation?: string
  createdAt: Date | string
  pieceType: PieceType
  turn: Turn
  gameId: string
}
