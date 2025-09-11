"use client"

import type React from "react"

import { useCallback } from "react"
import { cn } from "@/lib/utils"

type PieceType = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn"
type PieceColor = "white" | "black"

interface ChessPiece {
  type: PieceType
  color: PieceColor
}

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

const pieces: ChessPiece[] = [
  { type: "king", color: "white" },
  { type: "queen", color: "white" },
  { type: "rook", color: "white" },
  { type: "bishop", color: "white" },
  { type: "knight", color: "white" },
  { type: "pawn", color: "white" },
]

export function PiecePalette() {
  const handleDragStart = useCallback((e: React.DragEvent, piece: ChessPiece) => {
    e.dataTransfer.setData("application/json", JSON.stringify(piece))
    e.dataTransfer.effectAllowed = "copy"
    e.currentTarget.classList.add("opacity-50")
  }, [])

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    e.currentTarget.classList.remove("opacity-50")
  }, [])

  return (
    <div className="grid grid-cols-2 gap-2">
      {pieces.map((piece, index) => (
        <div
          key={index}
          className={cn(
            "w-12 h-12 flex items-center justify-center text-2xl cursor-grab active:cursor-grabbing rounded-lg border-2 border-dashed transition-all duration-200",
            "hover:border-primary hover:bg-primary/5 hover:scale-105",
            "border-gray-300 bg-gray-50",
          )}
          draggable
          onDragStart={(e) => handleDragStart(e, piece)}
          onDragEnd={handleDragEnd}
          title={`${piece.color} ${piece.type}`}
        >
          <span className="select-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
            {pieceSymbols[piece.color][piece.type]}
          </span>
        </div>
      ))}
    </div>
  )
}
