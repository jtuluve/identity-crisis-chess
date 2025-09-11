"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { GameChessBoard } from "@/components/game-chess-board"
import { Crown, Users, Clock, RotateCcw } from "lucide-react"

interface Move {
  id: string
  player: "white" | "black"
  from: string
  to: string
  piece: string
  timestamp: Date
}

interface GameInterfaceProps {
  gameId: string
}

export function GameInterface({ gameId }: GameInterfaceProps) {
  const [currentPlayer, setCurrentPlayer] = useState<"white" | "black">("white")
  const [moves, setMoves] = useState<Move[]>([])
  const [gameStatus, setGameStatus] = useState<"playing" | "paused" | "finished">("playing")

  const handleMove = useCallback(
    (from: string, to: string, piece: string) => {
      const newMove: Move = {
        id: Math.random().toString(36).substring(2, 15),
        player: currentPlayer,
        from,
        to,
        piece,
        timestamp: new Date(),
      }

      setMoves((prev) => [...prev, newMove])
      setCurrentPlayer((prev) => (prev === "white" ? "black" : "white"))
    },
    [currentPlayer],
  )

  const resetGame = () => {
    setMoves([])
    setCurrentPlayer("white")
    setGameStatus("playing")
  }

  const formatSquare = (row: number, col: number): string => {
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"]
    const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"]
    return `${files[col]}${ranks[row]}`
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  Game #{gameId.slice(0, 8)}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant={gameStatus === "playing" ? "default" : "secondary"}>
                    {gameStatus === "playing" ? "In Progress" : "Paused"}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={resetGame}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <GameChessBoard onMove={handleMove} formatSquare={formatSquare} />
            </CardContent>
          </Card>
        </div>

        {/* Game Sidebar */}
        <div className="space-y-6">
          {/* Players */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Players
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  currentPlayer === "white" ? "bg-primary/10 border-primary" : "bg-muted"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-white border-2 border-gray-800 rounded-full"></div>
                  <span className="font-medium">White Player</span>
                </div>
                {currentPlayer === "white" && (
                  <Badge variant="default" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    Turn
                  </Badge>
                )}
              </div>

              <div
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  currentPlayer === "black" ? "bg-primary/10 border-primary" : "bg-muted"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-800 rounded-full"></div>
                  <span className="font-medium">Black Player</span>
                </div>
                {currentPlayer === "black" && (
                  <Badge variant="default" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    Turn
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Move Log */}
          <Card>
            <CardHeader>
              <CardTitle>Move History</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                {moves.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-4">No moves yet. Make the first move!</p>
                ) : (
                  <div className="space-y-2">
                    {moves.map((move, index) => (
                      <div key={move.id} className="flex items-center justify-between text-sm">
                        <span className="font-mono">
                          {index + 1}. {move.player === "white" ? "♔" : "♚"} {move.from} → {move.to}
                        </span>
                        <span className="text-muted-foreground text-xs">{move.timestamp.toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Game Info */}
          <Card>
            <CardHeader>
              <CardTitle>Game Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mode:</span>
                <span>Classic Chess</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Moves:</span>
                <span>{moves.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Turn:</span>
                <span className="capitalize">{currentPlayer}</span>
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground">
                No legal move validation - any piece can move to any square.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
