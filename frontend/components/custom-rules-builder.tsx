"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CustomBoard } from "@/components/custom-board";
import { PiecePalette } from "@/components/piece-palette";
import { MoveDefinitionModal } from "@/components/move-definition-modal";
import { Settings, Save, Share, Eye, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Turn as PieceColor, PieceType } from "@/types/chess.types";
import { boardConfigApi } from "@/lib/api/boardconfig-api";

interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

interface CustomMove {
  pieceType: PieceType;
  pieceColor: PieceColor;
  moveAs: PieceType;
}

interface CustomRuleset {
  id: string;
  name: string;
  description: string;
  board: (ChessPiece | null)[][];
  customMoves: CustomMove[];
  createdAt: Date;
}

const generateFen = (board: (ChessPiece | null)[][]): string => {
  const fullBoard: (ChessPiece | null)[][] = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null));

  // Copy white pieces from the 4x8 setup to the full board (ranks 1-4)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 8; j++) {
      fullBoard[7 - i][j] = board[3 - i][j];
    }
  }

  // Mirror black pieces (ranks 5-8)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 8; j++) {
      const whitePiece = board[i][j];
      if (whitePiece) {
        fullBoard[i][j] = { ...whitePiece, color: PieceColor.BLACK };
      }
    }
  }

  let fen = "";
  for (let i = 0; i < 8; i++) {
    let emptySquares = 0;
    for (let j = 0; j < 8; j++) {
      const piece = fullBoard[i][j];
      if (piece) {
        if (emptySquares > 0) {
          fen += emptySquares;
          emptySquares = 0;
        }
        fen += piece.color === PieceColor.WHITE ? piece.type.toUpperCase() : piece.type.toLowerCase();
      } else {
        emptySquares++;
      }
    }
    if (emptySquares > 0) {
      fen += emptySquares;
    }
    if (i < 7) {
      fen += "/";
    }
  }

  return `${fen} w - - 0 1`;
};

export function CustomRulesBuilder() {
  const { toast } = useToast();
  const [rulesetName, setRulesetName] = useState("");
  const [rulesetDescription, setRulesetDescription] = useState("");
  const [board, setBoard] = useState<(ChessPiece | null)[][]>(
    Array(4)
      .fill(null)
      .map(() => Array(8).fill(null))
  );
  const [customMoves, setCustomMoves] = useState<CustomMove[]>([]);
  const [selectedPieceForMove, setSelectedPieceForMove] = useState<{
    type: PieceType;
    color: PieceColor;
    row: number;
    col: number;
  } | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const handlePieceDrop = useCallback(
    (piece: ChessPiece, row: number, col: number) => {
      setBoard((board) => {
        const newBoard = board.map((r) => [...r]);
        newBoard[row][col] = piece;

        return newBoard;
      });
      setSavedId(null);
    },
    [board]
  );

  const handlePieceRemove = useCallback(
    (row: number, col: number) => {
      setBoard((board) => {
        const newBoard = board.map((r) => [...r]);
        newBoard[row][col] = null;
        return newBoard;
      });
      setSavedId(null);
    },
    [board]
  );

  const handlePieceClick = useCallback(
    (piece: ChessPiece, row: number, col: number) => {
      if (piece.type === PieceType.k) {
        toast({
          title: "Cannot Modify King",
          description: "The King's moves cannot be changed.",
          variant: "destructive",
        });
        return;
      }
      setSelectedPieceForMove({ ...piece, row, col });
    },
    [toast]
  );

  const handleSaveCustomMove = useCallback(
    (moveAs: PieceType) => {
      if (!selectedPieceForMove) return;

      const newCustomMove: CustomMove = {
        pieceType: selectedPieceForMove.type,
        pieceColor: selectedPieceForMove.color,
        moveAs,
      };

      setCustomMoves((prev) => {
        const filtered = prev.filter(
          (move) =>
            !(
              move.pieceType === newCustomMove.pieceType &&
              move.pieceColor === newCustomMove.pieceColor
            )
        );
        return [...filtered, newCustomMove];
      });

      setSavedId(null);
      setSelectedPieceForMove(null);
      toast({
        title: "Custom Move Saved",
        description: `Defined custom moves for ${selectedPieceForMove.color} ${selectedPieceForMove.type}`,
      });
    },
    [selectedPieceForMove, toast]
  );

  const saveRuleset = useCallback(async () => {
    if (!rulesetName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for your custom ruleset",
        variant: "destructive",
      });
      return;
    }

    const hasKing = board.flat().some((piece) => piece?.type === PieceType.k);
    if (!hasKing) {
      toast({
        title: "King Required",
        description: "The board must contain a King.",
        variant: "destructive",
      });
      return;
    }

    const initialState = generateFen(board);
    const roleOverride = customMoves.map(move => move.pieceType).join('');

    try {
      const res = await boardConfigApi.createBoardConfig({
        name: rulesetName,
        description: rulesetDescription,
        initialState,
        roleOverride,
      });

      setSavedId(res.id);
      toast({
        title: "Ruleset Saved",
        description: `"${rulesetName}" has been saved successfully`,
      });
    } catch (error) {
      toast({
        title: "Error Saving Ruleset",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  }, [rulesetName, rulesetDescription, board, customMoves, toast]);

  const shareRuleset = useCallback(() => {
    if (!savedId) {
      toast({
        title: "Save First",
        description: "Please save your ruleset before sharing",
        variant: "destructive",
      });
      return;
    }

    const shareUrl = `${window.location.origin}/custom/${savedId}`;

    navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Share Link Copied",
      description: "The shareable link has been copied to your clipboard",
    });
  }, [savedId, toast]);

  const clearBoard = () => {
    setBoard(
      Array(4)
        .fill(null)
        .map(() => Array(8).fill(null))
    );
    setCustomMoves([]);
    setSavedId(null);
  };

  const loadStandardSetup = () => {
    const standardBoard: (ChessPiece | null)[][] = Array(4)
      .fill(null)
      .map(() => Array(8).fill(null));

    for (let col = 0; col < 8; col++) {
      standardBoard[1][col] = { type: PieceType.p, color: PieceColor.WHITE };
    }

    const pieceOrder: PieceType[] = [
      PieceType.r,
      PieceType.n,
      PieceType.b,
      PieceType.q,
      PieceType.k,
      PieceType.b,
      PieceType.n,
      PieceType.r,
    ];
    for (let col = 0; col < 8; col++) {
      standardBoard[0][col] = {
        type: pieceOrder[col],
        color: PieceColor.WHITE,
      };
    }

    setBoard(standardBoard);
    setSavedId(null);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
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
                    onChange={(e) => {
                      setRulesetName(e.target.value);
                      setSavedId(null);
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="ruleset-description">Description</Label>
                  <Input
                    id="ruleset-description"
                    placeholder="A brief description of your variant"
                    value={rulesetDescription}
                    onChange={(e) => {
                      setRulesetDescription(e.target.value);
                      setSavedId(null);
                    }}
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
                {savedId && (
                  <Button onClick={shareRuleset} variant="secondary" size="sm">
                    <Share className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Board Setup</CardTitle>
              <p className="text-sm text-muted-foreground">
                Drag pieces from the palette to set initial positions. Click
                pieces on the board to define custom moves.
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

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Piece Palette</CardTitle>
              <p className="text-sm text-muted-foreground">
                Drag pieces to the board
              </p>
            </CardHeader>
            <CardContent>
              <PiecePalette />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Custom Moves</CardTitle>
              <p className="text-sm text-muted-foreground">
                Click pieces on the board to define their movement patterns
              </p>
            </CardHeader>
            <CardContent>
              {customMoves.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No custom moves defined yet
                </p>
              ) : (
                <div className="space-y-2">
                  {customMoves.map((move, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted rounded"
                    >
                      <span className="text-sm font--medium capitalize">
                        {move.pieceColor} {move.pieceType}
                      </span>
                      <Badge variant="secondary" className="text-xs capitalize">
                        Moves like {move.moveAs}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {selectedPieceForMove && (
        <MoveDefinitionModal
          piece={selectedPieceForMove}
          onSave={handleSaveCustomMove}
          onClose={() => setSelectedPieceForMove(null)}
          existingMove={
            customMoves.find(
              (move) =>
                move.pieceColor === selectedPieceForMove.color &&
                move.pieceType === selectedPieceForMove.type
            )?.moveAs
          }
        />
      )}
    </div>
  );
}
