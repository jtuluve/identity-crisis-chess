"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { cn } from "@/lib/utils"

type PieceType = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn"
type PieceColor = "white" | "black"

interface ChessPiece {
  type: PieceType
  color: PieceColor
}

type BoardPosition = ChessPiece | null
type Board = BoardPosition[][]

// Chess piece Unicode symbols
const pieceSymbols: Record<PieceColor, Record<PieceType, string>> = {
  white: {
    king: "♔",
    queen: "♕",
    rook: "♖",
    bishop: "♗",
    knight: "♘",
    pawn: "♙",
  },
  black: {
    king: "♚",
    queen: "♛",
    rook: "♜",
    bishop: "♝",
    knight: "♞",
    pawn: "♟",
  },
}

// Initial chess board setup
const createInitialBoard = (): Board => {
  const board: Board = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null))

  // Place pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: "pawn", color: "black" }
    board[6][col] = { type: "pawn", color: "white" }
  }

  // Place other pieces
  const pieceOrder: PieceType[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"]

  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: pieceOrder[col], color: "black" }
    board[7][col] = { type: pieceOrder[col], color: "white" }
  }

  return board
}

interface GameChessBoardProps {
  onMove: (from: string, to: string, piece: string) => void
  formatSquare: (row: number, col: number) => string
}

interface SquareProps {
  piece: ChessPiece | null
  isLight: boolean
  isHighlighted: boolean
  isSelected: boolean
  onClick: () => void
  onDragStart: (e: React.DragEvent) => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: (e: React.DragEvent) => void
  row: number
  col: number
}

const Square = ({
  piece,
  isLight,
  isHighlighted,
  isSelected,
  onClick,
  onDragStart,
  onDragOver,
  onDrop,
  row,
  col,
}: SquareProps) => {
  return (
    <div
      className={cn(
        "w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center text-2xl sm:text-4xl cursor-pointer relative transition-all duration-200",
        isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
        isHighlighted && "ring-2 ring-primary/50",
        isSelected && "ring-2 ring-primary ring-offset-2",
        "hover:brightness-110",
      )}
      onClick={onClick}
      onDragOver={onDragOver}
      onDrop={onDrop}
      data-row={row}
      data-col={col}
    >
      {/* Highlight overlay for all squares when piece is selected */}
      {isHighlighted && (
        <div className={cn("absolute inset-0 pointer-events-none", isLight ? "bg-blue-200/40" : "bg-blue-600/40")} />
      )}

      {piece && (
        <span
          className={cn(
            "select-none transition-all duration-200 hover:scale-110 relative z-10",
            piece.color === "white"
              ? "text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
              : "text-black drop-shadow-[0_2px_2px_rgba(255,255,255,0.3)]",
          )}
          draggable
          onDragStart={onDragStart}
        >
          {pieceSymbols[piece.color][piece.type]}
        </span>
      )}
    </div>
  )
}

export function GameChessBoard({ onMove, formatSquare }: GameChessBoardProps) {
  const [board, setBoard] = useState<Board>(createInitialBoard)
  const [selectedSquare, setSelectedSquare] = useState<{ row: number; col: number } | null>(null)
  const [draggedPiece, setDraggedPiece] = useState<{ row: number; col: number } | null>(null)

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      if (selectedSquare) {
        // Move piece to clicked square
        const piece = board[selectedSquare.row][selectedSquare.col]
        if (piece) {
          const fromSquare = formatSquare(selectedSquare.row, selectedSquare.col)
          const toSquare = formatSquare(row, col)
          const pieceSymbol = pieceSymbols[piece.color][piece.type]

          onMove(fromSquare, toSquare, pieceSymbol)
        }

        const newBoard = board.map((r) => [...r])
        newBoard[selectedSquare.row][selectedSquare.col] = null
        newBoard[row][col] = piece

        setBoard(newBoard)
        setSelectedSquare(null)
      } else if (board[row][col]) {
        // Select piece
        setSelectedSquare({ row, col })
      }
    },
    [board, selectedSquare, onMove, formatSquare],
  )

  const handleDragStart = useCallback((e: React.DragEvent, row: number, col: number) => {
    setDraggedPiece({ row, col })
    setSelectedSquare({ row, col })
    e.dataTransfer.effectAllowed = "move"
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent, targetRow: number, targetCol: number) => {
      e.preventDefault()

      if (draggedPiece) {
        const piece = board[draggedPiece.row][draggedPiece.col]
        if (piece) {
          const fromSquare = formatSquare(draggedPiece.row, draggedPiece.col)
          const toSquare = formatSquare(targetRow, targetCol)
          const pieceSymbol = pieceSymbols[piece.color][piece.type]

          onMove(fromSquare, toSquare, pieceSymbol)
        }

        const newBoard = board.map((r) => [...r])
        newBoard[draggedPiece.row][draggedPiece.col] = null
        newBoard[targetRow][targetCol] = piece

        setBoard(newBoard)
        setDraggedPiece(null)
        setSelectedSquare(null)
      }
    },
    [board, draggedPiece, onMove, formatSquare],
  )

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* Top column labels (a-h) */}
        <div className="flex ml-6 mr-6">
          <div className="w-6"></div>
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((letter) => (
            <div
              key={letter}
              className="w-12 sm:w-16 h-6 flex items-center justify-center text-sm font-medium text-muted-foreground"
            >
              {letter}
            </div>
          ))}
          <div className="w-6"></div>
        </div>

        <div className="flex">
          {/* Left row labels (8-1) */}
          <div className="flex flex-col">
            {[8, 7, 6, 5, 4, 3, 2, 1].map((number) => (
              <div
                key={number}
                className="w-6 h-12 sm:h-16 flex items-center justify-center text-sm font-medium text-muted-foreground"
              >
                {number}
              </div>
            ))}
          </div>

          {/* Chess board */}
          <div className="grid grid-cols-8 border-4 border-amber-900 shadow-2xl rounded-lg overflow-hidden">
            {board.map((row, rowIndex) =>
              row.map((piece, colIndex) => {
                const isLight = (rowIndex + colIndex) % 2 === 0
                const isSelected = selectedSquare?.row === rowIndex && selectedSquare?.col === colIndex
                const isHighlighted = selectedSquare !== null

                return (
                  <Square
                    key={`${rowIndex}-${colIndex}`}
                    piece={piece}
                    isLight={isLight}
                    isHighlighted={isHighlighted}
                    isSelected={isSelected}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                    onDragStart={(e) => handleDragStart(e, rowIndex, colIndex)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                    row={rowIndex}
                    col={colIndex}
                  />
                )
              }),
            )}
          </div>

          {/* Right row labels (8-1) */}
          <div className="flex flex-col">
            {[8, 7, 6, 5, 4, 3, 2, 1].map((number) => (
              <div
                key={number}
                className="w-6 h-12 sm:h-16 flex items-center justify-center text-sm font-medium text-muted-foreground"
              >
                {number}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom column labels (a-h) */}
        <div className="flex ml-6 mr-6">
          <div className="w-6"></div>
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((letter) => (
            <div
              key={letter}
              className="w-12 sm:w-16 h-6 flex items-center justify-center text-sm font-medium text-muted-foreground"
            >
              {letter}
            </div>
          ))}
          <div className="w-6"></div>
        </div>
      </div>

      <div className="text-center space-y-2">
        <div className="flex gap-4 text-sm text-muted-foreground">
          <p>Click a piece, then click a square to move</p>
          <span>•</span>
          <p>Or drag and drop pieces</p>
        </div>
        <p className="text-xs text-muted-foreground">
          All squares are highlighted when a piece is selected - no move validation
        </p>
      </div>
    </div>
  )
}
