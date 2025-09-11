"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CustomBoard } from "@/components/custom-board"
import { PiecePalette } from "@/components/piece-palette"
import { MoveDefinitionModal } from "@/components/move-definition-modal"
import { Settings, Save, Share, Eye, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type PieceType = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn"
type PieceColor = "white" | "black"

interface ChessPiece {
  type: PieceType
  color: PieceColor
}

interface CustomMove {
  pieceType: PieceType
  pieceColor: PieceColor
  allowedMoves: { row: number; col: number }[]
}

interface CustomRuleset {
  id: string
  name: string
  description: string
  board: (ChessPiece | null)[][]
  customMoves: CustomMove[]
  createdAt: Date
}

export function CustomRulesBuilder() {
  const { toast } = useToast()
  const [rulesetName, setRulesetName] = useState("")
  const [rulesetDescription, setRulesetDescription] = useState("")
  const [board, setBoard] = useState<(ChessPiece | null)[][]>(
    Array(4)
      .fill(null)
      .map(() => Array(8).fill(null)),
  )
  const [customMoves, setCustomMoves] = useState<CustomMove[]>([])
  const [selectedPieceForMove, setSelectedPieceForMove] = useState<{
    type: PieceType
    color: PieceColor
    row: number
    col: number
  } | null>(null)
  const [savedRulesets, setSavedRulesets] = useState<CustomRuleset[]>([])

  const handlePieceDrop = useCallback(
    (piece: ChessPiece, row: number, col: number) => {
      const newBoard = board.map((r) => [...r])
      newBoard[row][col] = piece
      setBoard(newBoard)
    },
    [board],
  )

  const handlePieceRemove = useCallback(
    (row: number, col: number) => {
      const newBoard = board.map((r) => [...r])
      newBoard[row][col] = null
      setBoard(newBoard)
    },
    [board],
  )

  const handlePieceClick = useCallback((piece: ChessPiece, row: number, col: number) => {
    setSelectedPieceForMove({ ...piece, row, col })
  }, [])

  const handleSaveCustomMove = useCallback(
    (allowedMoves: { row: number; col: number }[]) => {
      if (!selectedPieceForMove) return

      const newCustomMove: CustomMove = {
        pieceType: selectedPieceForMove.type,
        pieceColor: selectedPieceForMove.color,
        allowedMoves,
      }

      setCustomMoves((prev) => {
        const filtered = prev.filter(
          (move) => !(move.pieceType === newCustomMove.pieceType && move.pieceColor === newCustomMove.pieceColor),
        )
        return [...filtered, newCustomMove]
      })

      setSelectedPieceForMove(null)
      toast({
        title: "Custom Move Saved",
        description: `Defined custom moves for ${selectedPieceForMove.color} ${selectedPieceForMove.type}`,
      })
    },
    [selectedPieceForMove, toast],
  )

  const saveRuleset = useCallback(() => {
    if (!rulesetName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for your custom ruleset",
        variant: "destructive",
      })
      return
    }

    const newRuleset: CustomRuleset = {
      id: Math.random().toString(36).substring(2, 15),
      name: rulesetName,
      description: rulesetDescription,
      board: board.map((r) => [...r]),
      customMoves: [...customMoves],
      createdAt: new Date(),
    }

    setSavedRulesets((prev) => [...prev, newRuleset])
    toast({
      title: "Ruleset Saved",
      description: `"${rulesetName}" has been saved successfully`,
    })
  }, [rulesetName, rulesetDescription, board, customMoves, toast])

  const shareRuleset = useCallback(() => {
    if (!rulesetName.trim()) {
      toast({
        title: "Save First",
        description: "Please save your ruleset before sharing",
        variant: "destructive",
      })
      return
    }

    const shareId = Math.random().toString(36).substring(2, 15)
    const shareUrl = `${window.location.origin}/custom/${shareId}`

    navigator.clipboard.writeText(shareUrl)
    toast({
      title: "Share Link Copied",
      description: "The shareable link has been copied to your clipboard",
    })
  }, [rulesetName, toast])

  const clearBoard = () => {
    setBoard(
      Array(4)
        .fill(null)
        .map(() => Array(8).fill(null)),
    )
    setCustomMoves([])
  }

  const loadStandardSetup = () => {
    const standardBoard: (ChessPiece | null)[][] = Array(4)
      .fill(null)
      .map(() => Array(8).fill(null))

    // Place white pawns in row 1 (second row)
    for (let col = 0; col < 8; col++) {
      standardBoard[1][col] = { type: "pawn", color: "white" }
    }

    // Place white pieces in row 0 (first row)
    const pieceOrder: PieceType[] = ["rook", "knight", "bishop", "queen", "king", "bishop", "knight", "rook"]
    for (let col = 0; col < 8; col++) {
      standardBoard[0][col] = { type: pieceOrder[col], color: "white" }
    }

    setBoard(standardBoard)
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Main Builder */}
        <div className="lg:col-span-3 space-y-6">
          {/* Header */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Custom Rules Builder
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ruleset-name">Ruleset Name</Label>
                  <Input
                    id="ruleset-name"
                    placeholder="My Custom Chess Variant"
                    value={rulesetName}
                    onChange={(e) => setRulesetName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="ruleset-description">Description</Label>
                  <Input
                    id="ruleset-description"
                    placeholder="A brief description of your variant"
                    value={rulesetDescription}
                    onChange={(e) => setRulesetDescription(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button onClick={loadStandardSetup} variant="outline" size="sm">
                  Load Standard Setup
                </Button>
                <Button onClick={clearBoard} variant="outline" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear Board
                </Button>
                <Button onClick={saveRuleset} size="sm">
                  <Save className="h-4 w-4 mr-2" />
                  Save Ruleset
                </Button>
                <Button onClick={shareRuleset} variant="secondary" size="sm">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Board */}
          <Card>
            <CardHeader>
              <CardTitle>Board Setup</CardTitle>
              <p className="text-sm text-muted-foreground">
                Drag pieces from the palette to set initial positions. Click pieces on the board to define custom moves.
              </p>
            </CardHeader>
            <CardContent>
              <CustomBoard
                board={board}
                onPieceDrop={handlePieceDrop}
                onPieceRemove={handlePieceRemove}
                onPieceClick={handlePieceClick}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Piece Palette */}
          <Card>
            <CardHeader>
              <CardTitle>Piece Palette</CardTitle>
              <p className="text-sm text-muted-foreground">Drag pieces to the board</p>
            </CardHeader>
            <CardContent>
              <PiecePalette />
            </CardContent>
          </Card>

          {/* Custom Moves */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Moves</CardTitle>
              <p className="text-sm text-muted-foreground">
                Click pieces on the board to define their movement patterns
              </p>
            </CardHeader>
            <CardContent>
              {customMoves.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No custom moves defined yet</p>
              ) : (
                <div className="space-y-2">
                  {customMoves.map((move, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm font-medium capitalize">
                        {move.pieceColor} {move.pieceType}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {move.allowedMoves.length} moves
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Saved Rulesets */}
          <Card>
            <CardHeader>
              <CardTitle>Saved Rulesets</CardTitle>
            </CardHeader>
            <CardContent>
              {savedRulesets.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No saved rulesets yet</p>
              ) : (
                <div className="space-y-2">
                  {savedRulesets.map((ruleset) => (
                    <div key={ruleset.id} className="p-2 bg-muted rounded">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{ruleset.name}</span>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-3 w-3" />
                        </Button>
                      </div>
                      {ruleset.description && (
                        <p className="text-xs text-muted-foreground mt-1">{ruleset.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Move Definition Modal */}
      {selectedPieceForMove && (
        <MoveDefinitionModal
          piece={selectedPieceForMove}
          onSave={handleSaveCustomMove}
          onClose={() => setSelectedPieceForMove(null)}
          existingMoves={new Set<string>()}
        />
      )}
    </div>
  )
}
