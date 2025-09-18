"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Copy,
  Share,
  UserPlus,
  MessageCircle,
  AlertCircle,
  Loader2,
  CheckCircle,
  Settings
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth/auth-context";
import { useRoomSocket } from "@/hooks/use-room-socket";

interface RoomInterfaceProps {
  roomId: string;
}

export function RoomInterface({ roomId }: RoomInterfaceProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  const {
    isConnected,
    currentRoom,
    error: socketError,
    joinRoom,
    leaveRoom,
    setReady,
    getRoom,
    socket: roomSocket
  } = useRoomSocket();

  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);

  useEffect(() => {
    if (isConnected && roomId && user) {
      joinRoom(roomId);
    }
  }, [isConnected, roomId, user, joinRoom]);

  useEffect(() => {
    if (isConnected && roomId && !currentRoom && !isLoading) {
      getRoom(roomId);
    }
  }, [isConnected, roomId, currentRoom, isLoading, getRoom]);

  useEffect(() => {
    if (currentRoom && currentRoom.id === roomId) {
      setIsLoading(false);
      setRoomError(null);
      const currentPlayer = currentRoom.players.find(p => p.userId === user?.id);
      setIsReady(currentPlayer?.ready || false);
    } else if (!currentRoom && !isLoading && !socketError) {
      setRoomError("Room not found or you are not in this room.");
    }
  }, [currentRoom, roomId, user, isLoading, socketError]);

  useEffect(() => {
    if (socketError) {
      setRoomError(socketError);
      setIsLoading(false);
      toast({
        title: "Room Connection Error",
        description: socketError,
        variant: "destructive",
      });
    }
  }, [socketError, toast]);

  // game start (redirect)
  useEffect(() => {
    if (isConnected) {
      const handleGameStart = (data: { gameId: string; players: any }) => {
        toast({
          title: "Game Starting!",
          description: `Game created with ID: ${data.gameId}`,
        });
        router.push(`/game/${data.gameId}`);
      };
      
      if (roomSocket) {
        roomSocket.on('game-start', handleGameStart);
      }
      return () => {
        if (roomSocket) {
          roomSocket.off('game-start', handleGameStart);
        }
      };
    }
  }, [isConnected, router, toast]);

  const handleLeaveRoom = useCallback(() => {
    if (isConnected && roomId) {
      leaveRoom(roomId);
      router.push('/rooms');
      toast({
        title: "Left Room",
        description: `You have left room ${roomId.slice(0, 8)}.`, 
      });
    }
  }, [isConnected, roomId, leaveRoom, router, toast]);

  const toggleReady = useCallback(() => {
    if (isConnected && roomId) {
      setReady(roomId, !isReady);
    }
  }, [isConnected, roomId, isReady, setReady]);

  const inviteLink = typeof window !== 'undefined' 
    ? `${window.location.origin}/room/${roomId}` 
    : '';

  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: "Invite Link Copied",
      description: "Share this link with friends to invite them to the room",
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You must be signed in to access this room. <Button variant="link" onClick={() => router.push('/login')}>Sign In</Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading room...</span>
        </div>
      </div>
    );
  }

  if (roomError || !currentRoom || currentRoom.id !== roomId) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {roomError || 'Room not found or failed to load.'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const room = currentRoom;
  const allPlayersReady = room.players.length >= 2 && room.players.every(p => p.ready);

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
                    Room: {room.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {room.players.length < room.maxPlayers ? 'Waiting for players to join' : 'All players joined'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={allPlayersReady ? "default" : "secondary"}>
                    {allPlayersReady ? 'Ready to Start' : 'Not Ready'}
                  </Badge>
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {roomError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{roomError}</AlertDescription>
                </Alert>
              )}
              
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

              {/* Ready Controls */}
              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={toggleReady}
                  variant={isReady ? "default" : "outline"}
                  disabled={!isConnected || room.players.length < room.maxPlayers}
                >
                  {isReady ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Ready!
                    </>
                  ) : (
                    "Ready Up"
                  )}
                </Button>
                <Button
                  onClick={handleLeaveRoom}
                  variant="destructive"
                  disabled={!isConnected}
                >
                  Leave Room
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Players List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Players ({room.players.length}/{room.maxPlayers})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {room.players.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {player.user.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {player.user.username}
                            {player.userId === user?.id && ' (You)'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge variant={player.ready ? "default" : "outline"}>
                      {player.ready ? "Ready" : "Not Ready"}
                    </Badge>
                  </div>
                ))}

                {room.players.length < room.maxPlayers && (
                  <div className="flex items-center justify-center p-6 border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <UserPlus className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">
                        Waiting for another player to join...
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Share the invite link above
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Room Info Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Room Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Room Name:</span>
                <span className="font-medium">{room.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Room ID:</span>
                <span className="font-mono">{room.id.slice(0, 8)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Players:</span>
                <span>{room.players.length}/{room.maxPlayers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">All Ready:</span>
                <span className={allPlayersReady ? 'text-green-600' : 'text-red-600'}>
                  {allPlayersReady ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Connection:</span>
                <span className={isConnected ? 'text-green-600' : 'text-red-600'}>
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              {room.boardConfig && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Custom Board:</span>
                  <Badge variant="outline" className="text-xs">
                    <Settings className="h-3 w-3 mr-1" />
                    {room.boardConfig.name}
                  </Badge>
                </div>
              )}
              
              {allPlayersReady && (
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="text-center">
                    <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-green-700 dark:text-green-300">
                      All players ready! Game will start automatically.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

    </div>
  );
}