"use client"

import { useState, useCallback, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { PieceColor, PieceType } from "@/types"
import { pieceSymbols } from "@/lib/constants"
interface ChessPiece {
  type: PieceType
  color: PieceColor
}

interface MoveDefinitionModalProps {
  piece: ChessPiece & { row: number; col: number }
  existingMoves: Set<string>
  onSave: (allowedMoves: { row: number; col: number }[]) => void
  onClose: () => void
}

export function MoveDefinitionModal({ piece, existingMoves, onSave, onClose }: MoveDefinitionModalProps) {
  const [selectedMoves, setSelectedMoves] = useState<Set<string>>(new Set())

  const boardSize = 15
  const centerPos = 7

  useEffect(() => {
    setSelectedMoves(existingMoves)
  }, [existingMoves])

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      // Don't allow center square (piece present)
      if (row === centerPos && col === centerPos) return

      const moveKey = `${row}-${col}`
      const newSelectedMoves = new Set(selectedMoves)

      if (newSelectedMoves.has(moveKey)) {
        newSelectedMoves.delete(moveKey)
      } else {
        newSelectedMoves.add(moveKey)
      }

      setSelectedMoves(newSelectedMoves)
    },
    [selectedMoves],
  )

  const handleSave = useCallback(() => {
    const allowedMoves = Array.from(selectedMoves).map((moveKey) => {
      const [row, col] = moveKey.split("-").map(Number)
      return { row: row, col: col }
    })

    onSave(allowedMoves)
  }, [selectedMoves, onSave])

  const clearMoves = () => {
    setSelectedMoves(new Set())
  }

  const isSquareLight = (row: number, col: number) => (row + col) % 2 === 0

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{pieceSymbols[piece.color][piece.type]}</span>
            Define Custom Moves for {piece.color} {piece.type}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Click squares to define where this piece can move. The piece is shown at the center.
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{selectedMoves.size} moves selected</Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={clearMoves}>
                Clear All
              </Button>
              <Button onClick={handleSave} disabled={selectedMoves.size === 0}>
                Save Moves
              </Button>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="grid grid-cols-15 border-2 border-border rounded-lg overflow-hidden">
              {Array.from({ length: boardSize }, (_, row) =>
                Array.from({ length: boardSize }, (_, col) => {
                  const isLight = isSquareLight(row, col)
                  const isCenter = row === centerPos && col === centerPos
                  const moveKey = `${row}-${col}`
                  const isSelected = selectedMoves.has(moveKey)

                  return (
                    <div
                      key={`${row}-${col}`}
                      className={cn(
                        "w-6 h-6 flex items-center justify-center cursor-pointer border border-border/20 transition-all duration-200",
                        isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
                        isSelected && "bg-green-400 hover:bg-green-500",
                        isCenter && "bg-primary/20 border-primary",
                        !isCenter && "hover:bg-blue-200 dark:hover:bg-blue-800",
                      )}
                      onClick={() => handleSquareClick(row, col)}
                    >
                      {isCenter && <span className="text-lg">{pieceSymbols[piece.color][piece.type]}</span>}
                    </div>
                  )
                }),
              )}
            </div>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Green squares = allowed moves • Center square = piece position
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
