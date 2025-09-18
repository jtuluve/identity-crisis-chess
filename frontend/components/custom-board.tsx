"use client";

import type React from "react";

import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { pieceSymbols } from "@/lib/constants";
import { PieceColor, PieceType } from "@/types";

interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

interface CustomBoardProps {
  board: (ChessPiece | null)[][];
  onPieceDrop: (piece: ChessPiece, row: number, col: number) => void;
  onPieceRemove: (row: number, col: number) => void;
  onPieceClick: (piece: ChessPiece, row: number, col: number) => void;
}

export function CustomBoard({
  board,
  onPieceDrop,
  onPieceRemove,
  onPieceClick,
}: CustomBoardProps) {
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    // e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, row: number, col: number) => {
      e.preventDefault();
      const pieceData = e.dataTransfer.getData("application/json");
      if (pieceData) {
        try {
          const piece = JSON.parse(pieceData) as ChessPiece & {
            row?: number;
            col?: number;
          };
          if (piece.row !== undefined && piece.col !== undefined) {
            onPieceRemove(piece.row, piece.col);
          }
          onPieceDrop(piece, row, col);
        } catch (error) {
          console.error("Failed to parse piece data:", error);
        }
      }
    },
    [onPieceDrop]
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent, piece: ChessPiece, row: number, col: number) => {
      const newPiece = { ...piece, row, col };
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("application/json", JSON.stringify(newPiece));
    },
    []
  );

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      const piece = board[row][col];
      if (piece) {
        onPieceClick(piece, row, col);
      }
    },
    [board, onPieceClick]
  );

  const handlePieceRightClick = useCallback(
    (e: React.MouseEvent, row: number, col: number) => {
      e.preventDefault();
      onPieceRemove(row, col);
    },
    [onPieceRemove]
  );

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* Top column labels */}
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
          {/* Left row labels */}
          <div className="flex flex-col">
            {[8, 7, 6, 5].map((number) => (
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
            {board.slice(0, 4).map((row, rowIndex) =>
              row.map((piece, colIndex) => {
                const isLight = (rowIndex + colIndex) % 2 === 0;

                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={cn(
                      "w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center text-2xl sm:text-4xl cursor-pointer relative transition-all duration-200 border-2 border-transparent",
                      isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
                      "hover:border-primary/50 hover:brightness-110"
                    )}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                    onContextMenu={(e) =>
                      handlePieceRightClick(e, rowIndex, colIndex)
                    }
                  >
                    {piece && (
                      <span
                        className={cn(
                          "select-none transition-all duration-200 hover:scale-110 cursor-move",
                          piece.color === "WHITE"
                            ? "text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
                            : "text-black drop-shadow-[0_2px_2px_rgba(255,255,255,0.3)]"
                        )}
                        title={`Click to define custom moves for ${piece.color} ${piece.type}`}
                        draggable
                        onDragStart={(e) =>
                          handleDragStart(e, piece, rowIndex, colIndex)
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

          {/* Right row labels */}
          <div className="flex flex-col">
            {[8, 7, 6, 5].map((number) => (
              <div
                key={number}
                className="w-6 h-12 sm:h-16 flex items-center justify-center text-sm font-medium text-muted-foreground"
              >
                {number}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom column labels */}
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

      <div className="text-center space-y-1">
        <p className="text-sm text-muted-foreground">
          Drag pieces from palette • Click pieces to define moves • Right-click
          to remove
        </p>
        <p className="text-xs text-muted-foreground">
          Setup white pieces only - black pieces will be generated automatically
        </p>
      </div>
    </div>
  );
}
