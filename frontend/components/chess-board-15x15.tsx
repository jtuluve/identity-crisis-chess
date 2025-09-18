"use client";

import { pieceSymbols } from "@/lib/constants";
import { ChessPiece, Turn as PieceColor, PieceType } from "@/types/chess.types";
import type React from "react";

import { useState } from "react";

type Board = (ChessPiece | null)[][];

const createInitialBoard = (): Board => {
  const board: Board = Array(15)
    .fill(null)
    .map(() => Array(15).fill(null));

  board[7][7] = { type: PieceType.k, color: PieceColor.WHITE };

  return board;
};

export default function ChessBoard15x15() {
  const [board, setBoard] = useState<Board>(createInitialBoard());
  const [selectedSquare, setSelectedSquare] = useState<[number, number] | null>(
    null
  );
  const [draggedPiece, setDraggedPiece] = useState<{
    piece: ChessPiece;
    from: [number, number];
  } | null>(null);
  const [selectedSquares, setSelectedSquares] = useState<Set<string>>(
    new Set()
  );

  const handleSquareClick = (row: number, col: number) => {
    const hasPiece = board[row][col] !== null;

    if (hasPiece) {
      if (selectedSquare) {
        const [fromRow, fromCol] = selectedSquare;
        const newBoard = board.map((r) => [...r]);
        const piece = newBoard[fromRow][fromCol];

        newBoard[fromRow][fromCol] = null;
        newBoard[row][col] = piece;

        setBoard(newBoard);
        setSelectedSquare(null);
      } else if (board[row][col]) {
        setSelectedSquare([row, col]);
      }
    } else {
      const squareKey = `${row}-${col}`;
      const newSelectedSquares = new Set(selectedSquares);

      if (newSelectedSquares.has(squareKey)) {
        newSelectedSquares.delete(squareKey);
      } else {
        newSelectedSquares.add(squareKey);
      }

      setSelectedSquares(newSelectedSquares);
    }
  };

  const handleDragStart = (e: React.DragEvent, row: number, col: number) => {
    const piece = board[row][col];
    if (piece) {
      setDraggedPiece({ piece, from: [row, col] });
      e.dataTransfer.effectAllowed = "move";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, row: number, col: number) => {
    e.preventDefault();

    if (draggedPiece) {
      const [fromRow, fromCol] = draggedPiece.from;
      const newBoard = board.map((r) => [...r]);

      newBoard[fromRow][fromCol] = null;
      newBoard[row][col] = draggedPiece.piece;

      setBoard(newBoard);
      setDraggedPiece(null);
    }
  };

  const resetBoard = () => {
    setBoard(createInitialBoard());
    setSelectedSquare(null);
    setDraggedPiece(null);
    setSelectedSquares(new Set());
  };

  const isSquareLight = (row: number, col: number) => (row + col) % 2 === 0;

  const columnLabels = [
    "h",
    "g",
    "f",
    "e",
    "d",
    "c",
    "b",
    "a",
    "b",
    "c",
    "d",
    "e",
    "f",
    "g",
    "h",
  ];

  const rowLabels = [
    "8",
    "7",
    "6",
    "5",
    "4",
    "3",
    "2",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
  ];

  return (
    <div className="flex flex-col items-center space-y-4">
      <button
        onClick={resetBoard}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
      >
        Reset Board
      </button>

      <div className="flex flex-col">
        {/* Board with row labels */}
        <div className="flex">
          {/* Left row labels */}
          <div className="flex flex-col">
            {rowLabels.map((label) => (
              <div
                key={`left-${label}`}
                className="w-6 h-8 flex items-center justify-center text-xs text-slate-600"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Chess board */}
          <div className="grid grid-cols-15 border-2 border-slate-800">
            {board.map((row, rowIndex) =>
              row.map((piece, colIndex) => {
                const isLight = isSquareLight(rowIndex, colIndex);
                const isSelected =
                  selectedSquare &&
                  selectedSquare[0] === rowIndex &&
                  selectedSquare[1] === colIndex;
                const isHighlighted = selectedSquare !== null;
                const isSquareSelected = selectedSquares.has(
                  `${rowIndex}-${colIndex}`
                );
                const hasPiece = piece !== null;

                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      w-8 h-8 flex items-center justify-center cursor-pointer text-lg font-bold border border-slate-300
                      ${
                        isSquareSelected
                          ? isLight
                            ? "bg-[#c7f0ab]"
                            : "bg-[#91974f]"
                          : isLight
                          ? "bg-amber-100"
                          : "bg-amber-800"
                      }
                      ${isSelected ? "ring-2 ring-blue-500" : ""}
                      ${
                        isHighlighted && hasPiece
                          ? isLight
                            ? "bg-blue-200"
                            : "bg-blue-600"
                          : ""
                      }
                      hover:opacity-80 transition-all
                    `}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                  >
                    {piece && (
                      <span
                        className={`
                          select-none cursor-grab active:cursor-grabbing
                          ${
                            piece.color === "WHITE"
                              ? isLight
                                ? "text-slate-800"
                                : "text-slate-100"
                              : isLight
                              ? "text-slate-900"
                              : "text-slate-200"
                          }
                        `}
                        draggable
                        onDragStart={(e) =>
                          handleDragStart(e, rowIndex, colIndex)
                        }
                      >
                        {pieceSymbols[piece.color][piece.type]}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom column labels */}
        <div className="flex">
          <div className="w-6"></div>
          {columnLabels.map((label) => (
            <div
              key={`bottom-${label}`}
              className="w-8 h-6 flex items-center justify-center text-xs text-slate-600"
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
