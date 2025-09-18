// frontend/components/rooms-lobby.tsx
"use client"

import { useState, useCallback, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Users, Plus, Search, Crown, Settings, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useRoomSocket } from "@/hooks/use-room-socket" // Import the hook
import { CreateRoomModal } from "./create-room-modal" // Import the modal
import { Room } from "@/types/room.types" // Import Room type

export function RoomsLobby() {
  const router = useRouter()
  const { toast } = useToast()
  const {
    rooms,
    currentRoom,
    error,
    joinRoom,
    getRooms,
    isConnected,
  } = useRoomSocket() // Use the hook

  const [isCreateRoomModalOpen, setIsCreateRoomModalOpen] = useState(false)
  const [joinRoomId, setJoinRoomId] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  // Effect to handle navigation after joining/creating a room
  useEffect(() => {
    if (currentRoom && currentRoom.id) {
      router.push(`/room/${currentRoom.id}`);
    }
  }, [currentRoom, router]);

  // Effect to show errors from socket
  useEffect(() => {
    if (error) {
      toast({
        title: "Socket Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleJoinRoom = useCallback(
    (roomId: string) => {
      if (!isConnected) {
        toast({
          title: "Not Connected",
          description: "Please wait for the socket to connect.",
          variant: "destructive",
        });
        return;
      }
      joinRoom(roomId); // Use socket to join
    },
    [joinRoom, isConnected, toast],
  );

  const joinRoomById = useCallback(() => {
    if (!joinRoomId.trim()) {
      toast({
        title: "Room ID Required",
        description: "Please enter a room ID to join",
        variant: "destructive",
      })
      return
    }
    handleJoinRoom(joinRoomId);
    setJoinRoomId("");
  }, [joinRoomId, handleJoinRoom, toast]);

  const filteredRooms = rooms.filter(
    (room) =>
      room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.players.some(player => player.user.username.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const formatTimeAgo = (dateString: Date | string) => {
    const date = new Date(dateString);
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ago`
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Room Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Create Room */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Create Room
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={() => setIsCreateRoomModalOpen(true)} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create New Room
              </Button>
            </CardContent>
          </Card>

          {/* Join by ID */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Join Room
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="room-id">Room ID</Label>
                <Input
                  id="room-id"
                  placeholder="Enter room ID"
                  value={joinRoomId}
                  onChange={(e) => setJoinRoomId(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && joinRoomById()}
                />
              </div>
              <Button onClick={joinRoomById} variant="outline" className="w-full bg-transparent">
                <Users className="h-4 w-4 mr-2" />
                Join Room
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Lobby Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Rooms:</span>
                <span>{rooms.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Waiting:</span>
                <span>{rooms.filter((r) => r.players.length < r.maxPlayers).length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Playing:</span>
                <span>{rooms.filter((r) => r.players.length === r.maxPlayers).length}</span> {/* Simplified playing status */}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Room List */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Available Rooms
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search rooms..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-48"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredRooms.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {searchTerm ? "No rooms match your search" : "No rooms available"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">Create a new room to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRooms.map((room) => (
                    <div
                      key={room.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-medium">{room.name}</h3>
                          <Badge
                            variant={
                              room.players.length < room.maxPlayers
                                ? "default"
                                : "secondary"
                            }
                          >
                            {room.players.length < room.maxPlayers ? "Waiting" : "Full"}
                          </Badge>
                          {room.boardConfig && (
                            <Badge variant="outline" className="text-xs">
                              <Settings className="h-3 w-3 mr-1" />
                              Custom
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Crown className="h-3 w-3" />
                            {room.players[0]?.user?.username || "Unknown"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {room.players.length}/{room.maxPlayers}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(room.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleJoinRoom(room.id)}
                          disabled={room.players.length >= room.maxPlayers}
                          size="sm"
                        >
                          {room.players.length < room.maxPlayers ? "Join" : "Full"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <CreateRoomModal
        isOpen={isCreateRoomModalOpen}
        onClose={() => setIsCreateRoomModalOpen(false)}
      />
    </div>
  )
}