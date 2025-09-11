"use client";

import { useState, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Users,
  Crown,
  Copy,
  Play,
  Settings,
  Share,
  UserPlus,
  MessageCircle,
  Send,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  joinedAt: Date;
}

interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: Date;
}

interface RoomInterfaceProps {
  roomId: string;
}

type PieceType = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
type PieceColor = "white" | "black";

export function RoomInterface({ roomId }: RoomInterfaceProps) {
  const router = useRouter();
  const { toast } = useToast();

  // Room state
  const [players, setPlayers] = useState<Player[]>([
    {
      id: "player-1",
      name: "You",
      isHost: true,
      isReady: true,
      joinedAt: new Date(),
    },
  ]);

  const [gameMode, setGameMode] = useState<"classic" | "custom">("classic");
  const [customRulesetId, setCustomRulesetId] = useState("");
  const [roomStatus, setRoomStatus] = useState<
    "waiting" | "starting" | "playing"
  >("waiting");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showCustomPreview, setShowCustomPreview] = useState(false);

  // Mock current player
  const currentPlayer = players.find((p) => p.name === "You");
  const isHost = currentPlayer?.isHost || false;
  const allPlayersReady =
    players.length >= 2 && players.every((p) => p.isReady);

  const inviteLink = `${
    typeof window !== "undefined" ? window.location.origin : ""
  }/room/${roomId}`;

  const copyInviteLink = useCallback(() => {
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Invite Link Copied",
      description: "Share this link with friends to invite them to the room",
    });
  }, [inviteLink, toast]);

  const toggleReady = useCallback(() => {
    if (!currentPlayer) return;

    setPlayers((prev) =>
      prev.map((p) =>
        p.id === currentPlayer.id ? { ...p, isReady: !p.isReady } : p
      )
    );
  }, [currentPlayer]);

  const startGame = useCallback(() => {
    if (!isHost || !allPlayersReady) return;

    setRoomStatus("starting");

    // Simulate game start delay
    setTimeout(() => {
      const gameId = Math.random().toString(36).substring(2, 15);
      router.push(`/game/${gameId}`);
    }, 2000);
  }, [isHost, allPlayersReady, router]);

  const sendMessage = useCallback(() => {
    if (!newMessage.trim() || !currentPlayer) return;

    const message: ChatMessage = {
      id: Math.random().toString(36).substring(2, 15),
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      message: newMessage.trim(),
      timestamp: new Date(),
    };

    setChatMessages((prev) => [...prev, message]);
    setNewMessage("");
  }, [newMessage, currentPlayer]);

  // Simulate players joining
  useEffect(() => {
    const timer = setTimeout(() => {
      if (players.length === 1) {
        setPlayers((prev) => [
          ...prev,
          {
            id: "player-2",
            name: "Alice",
            isHost: false,
            isReady: false,
            joinedAt: new Date(),
          },
        ]);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [players.length]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Room Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Room Header */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Room #{roomId.slice(0, 8)}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Waiting for players to join and get ready
                  </p>
                </div>
                <Badge
                  variant={roomStatus === "waiting" ? "default" : "secondary"}
                >
                  {roomStatus === "starting" ? "Starting..." : roomStatus}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <Share className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-mono">{inviteLink}</span>
                </div>
                <Button onClick={copyInviteLink} size="sm" variant="outline">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </Button>
              </div>

              {/* Game Mode Selection */}
              {isHost && (
                <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="font-medium flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Game Settings
                  </h3>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <Label htmlFor="game-mode">Game Mode</Label>
                      <p className="text-xs text-muted-foreground">
                        Choose between classic chess or custom rules
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Label htmlFor="game-mode" className="text-sm">
                        Classic
                      </Label>
                      <Switch
                        id="game-mode"
                        checked={gameMode === "custom"}
                        onCheckedChange={(checked: string) =>
                          setGameMode(checked ? "custom" : "classic")
                        }
                      />
                      <Label htmlFor="game-mode" className="text-sm">
                        Custom
                      </Label>
                    </div>
                  </div>

                  {gameMode === "custom" && (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="ruleset-id">Custom Ruleset ID</Label>
                        <Input
                          id="ruleset-id"
                          placeholder="Enter custom ruleset ID"
                          value={customRulesetId}
                          onChange={(e) => setCustomRulesetId(e.target.value)}
                        />
                      </div>
                      {customRulesetId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowCustomPreview(true)}
                          className="w-full"
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Preview Custom Rules
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Ready/Start Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {!isHost && (
                    <Button
                      onClick={toggleReady}
                      variant={currentPlayer?.isReady ? "default" : "outline"}
                    >
                      {currentPlayer?.isReady ? "Ready!" : "Ready Up"}
                    </Button>
                  )}
                </div>

                {isHost && (
                  <Button
                    onClick={startGame}
                    disabled={!allPlayersReady || roomStatus === "starting"}
                    className="ml-auto"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {roomStatus === "starting" ? "Starting..." : "Start Game"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Players List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Players ({players.length}/2)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {player.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{player.name}</span>
                          {player.isHost && (
                            <Badge variant="secondary" className="text-xs">
                              <Crown className="h-3 w-3 mr-1" />
                              Host
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Joined {formatTime(player.joinedAt)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={player.isReady ? "default" : "outline"}>
                      {player.isReady ? "Ready" : "Not Ready"}
                    </Badge>
                  </div>
                ))}

                {players.length < 2 && (
                  <div className="flex items-center justify-center p-6 border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <UserPlus className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Waiting for another player to join...
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Sidebar */}
        <div className="space-y-6">
          <Card className="h-96">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Room Chat
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex flex-col h-80">
              <ScrollArea className="flex-1 p-4">
                {chatMessages.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No messages yet. Say hello!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {chatMessages.map((msg) => (
                      <div key={msg.id} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {msg.playerName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(msg.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
              <Separator />
              <div className="p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  />
                  <Button onClick={sendMessage} size="sm">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {showCustomPreview && (
        <CustomRulesPreviewModal
          rulesetId={customRulesetId}
          onClose={() => setShowCustomPreview(false)}
        />
      )}
    </div>
  );
}

function CustomRulesPreviewModal({
  rulesetId,
  onClose,
}: {
  rulesetId: string;
  onClose: () => void;
}) {
  const [selectedPiece, setSelectedPiece] = useState<{
    type: PieceType;
    color: PieceColor;
  } | null>(null);

  // Mock custom ruleset data
  const mockRuleset = {
    name: "Custom Variant",
    board: Array(4)
      .fill(null)
      .map(() => Array(8).fill(null)),
    customMoves: [
      {
        pieceType: "pawn" as PieceType,
        pieceColor: "white" as PieceColor,
        allowedMoves: [
          { row: 1, col: 0 },
          { row: 2, col: 0 },
        ],
      },
      {
        pieceType: "rook" as PieceType,
        pieceColor: "white" as PieceColor,
        allowedMoves: [
          { row: 1, col: 0 },
          { row: -1, col: 0 },
          { row: 0, col: 1 },
          { row: 0, col: -1 },
        ],
      },
    ],
  };

  // Set up mock board with some pieces
  mockRuleset.board[0] = [
    { type: "rook", color: "white" },
    { type: "knight", color: "white" },
    { type: "bishop", color: "white" },
    { type: "queen", color: "white" },
    { type: "king", color: "white" },
    { type: "bishop", color: "white" },
    { type: "knight", color: "white" },
    { type: "rook", color: "white" },
  ];
  mockRuleset.board[1] = Array(8).fill({ type: "pawn", color: "white" });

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
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Custom Rules Preview - {mockRuleset.name}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Click any piece to see its custom movement pattern
          </p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="grid grid-cols-8 border-2 border-border rounded-lg overflow-hidden">
              {mockRuleset.board.map((row, rowIndex) =>
                row.map((piece, colIndex) => {
                  const isLight = (rowIndex + colIndex) % 2 === 0;

                  return (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={cn(
                        "w-12 h-12 flex items-center justify-center text-2xl cursor-pointer transition-all duration-200",
                        isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
                        piece && "hover:bg-blue-200 dark:hover:bg-blue-800"
                      )}
                      onClick={() =>
                        piece &&
                        setSelectedPiece({
                          type: piece.type,
                          color: piece.color,
                        })
                      }
                    >
                      {piece && (
                        <span className="text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                          {
                            pieceSymbols[piece.color as PieceColor][
                              piece.type as PieceType
                            ]
                          }
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {selectedPiece && (
          <PieceMovesModal
            piece={selectedPiece}
            moves={
              mockRuleset.customMoves.find(
                (m) =>
                  m.pieceType === selectedPiece.type &&
                  m.pieceColor === selectedPiece.color
              )?.allowedMoves || []
            }
            onClose={() => setSelectedPiece(null)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function PieceMovesModal({
  piece,
  moves,
  onClose,
}: {
  piece: { type: PieceType; color: PieceColor };
  moves: { row: number; col: number }[];
  onClose: () => void;
}) {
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
  };

  const boardSize = 15;
  const centerPos = 7;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">
              {pieceSymbols[piece.color][piece.type]}
            </span>
            {piece.color} {piece.type} - Legal Moves
          </DialogTitle>
        </DialogHeader>

        <div className="flex justify-center">
          <div className="grid grid-cols-15 border-2 border-border rounded-lg overflow-hidden">
            {Array.from({ length: boardSize }, (_, row) =>
              Array.from({ length: boardSize }, (_, col) => {
                const isLight = (row + col) % 2 === 0;
                const isCenter = row === centerPos && col === centerPos;
                const isMove = moves.some(
                  (move) =>
                    move.row === row - centerPos && move.col === col - centerPos
                );

                return (
                  <div
                    key={`${row}-${col}`}
                    className={cn(
                      "w-4 h-4 flex items-center justify-center border border-border/20",
                      isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
                      isMove && "bg-green-400",
                      isCenter && "bg-primary/20 border-primary"
                    )}
                  >
                    {isCenter && (
                      <span className="text-xs">
                        {pieceSymbols[piece.color][piece.type]}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
