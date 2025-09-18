"use client"

import { useState, useCallback } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PieceColor, PieceType } from "@/types"
import { pieceSymbols } from "@/lib/constants"

interface ChessPiece {
  type: PieceType
  color: PieceColor
}

interface MoveDefinitionModalProps {
  piece: ChessPiece & { row: number; col: number }
  existingMove?: PieceType
  onSave: (moveAs: PieceType) => void
  onClose: () => void
}

const pieceMoveOptions = [
  { value: PieceType.p, label: "Pawn" },
  { value: PieceType.r, label: "Rook" },
  { value: PieceType.n, label: "Knight" },
  { value: PieceType.b, label: "Bishop" },
  { value: PieceType.q, label: "Queen" },
]

export function MoveDefinitionModal({ piece, existingMove, onSave, onClose }: MoveDefinitionModalProps) {
  const [selectedMove, setSelectedMove] = useState<PieceType | undefined>(existingMove)

  const handleSave = useCallback(() => {
    if (selectedMove) {
      onSave(selectedMove)
    }
  }, [selectedMove, onSave])

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{pieceSymbols[piece.color][piece.type]}</span>
            Define Moves for {piece.color} {piece.type}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Select which piece's movement this piece should copy.
          </p>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Select onValueChange={(value:PieceType) => setSelectedMove(value)} defaultValue={selectedMove}>
            <SelectTrigger>
              <SelectValue placeholder="Select a move type" />
            </SelectTrigger>
            <SelectContent>
              {pieceMoveOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!selectedMove}>
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
