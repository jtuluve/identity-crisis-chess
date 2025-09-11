"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Users, Plus, Search, Crown, Settings, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface Room {
  id: string
  name: string
  host: string
  players: string[]
  maxPlayers: number
  gameMode: "classic" | "custom"
  customRulesetId?: string
  status: "waiting" | "playing" | "finished"
  createdAt: Date
}

// Mock rooms data - in a real app this would come from a backend
const mockRooms: Room[] = [
  {
    id: "room-1",
    name: "Quick Classic Game",
    host: "Alice",
    players: ["Alice"],
    maxPlayers: 2,
    gameMode: "classic",
    status: "waiting",
    createdAt: new Date(Date.now() - 300000),
  },
  {
    id: "room-2",
    name: "Custom Rules Battle",
    host: "Bob",
    players: ["Bob", "Charlie"],
    maxPlayers: 2,
    gameMode: "custom",
    customRulesetId: "custom-123",
    status: "playing",
    createdAt: new Date(Date.now() - 600000),
  },
  {
    id: "room-3",
    name: "Learning Session",
    host: "Diana",
    players: ["Diana"],
    maxPlayers: 2,
    gameMode: "classic",
    status: "waiting",
    createdAt: new Date(Date.now() - 120000),
  },
]

export function RoomsLobby() {
  const router = useRouter()
  const { toast } = useToast()
  const [rooms, setRooms] = useState<Room[]>(mockRooms)
  const [roomName, setRoomName] = useState("")
  const [joinRoomId, setJoinRoomId] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  const createRoom = useCallback(() => {
    if (!roomName.trim()) {
      toast({
        title: "Room Name Required",
        description: "Please enter a name for your room",
        variant: "destructive",
      })
      return
    }

    const newRoomId = Math.random().toString(36).substring(2, 15)
    const newRoom: Room = {
      id: newRoomId,
      name: roomName,
      host: "You", // In a real app, this would be the current user
      players: ["You"],
      maxPlayers: 2,
      gameMode: "classic",
      status: "waiting",
      createdAt: new Date(),
    }

    setRooms((prev) => [newRoom, ...prev])
    setRoomName("")
    router.push(`/room/${newRoomId}`)
  }, [roomName, router, toast])

  const joinRoom = useCallback(
    (roomId: string) => {
      const room = rooms.find((r) => r.id === roomId)
      if (!room) {
        toast({
          title: "Room Not Found",
          description: "The room you're trying to join doesn't exist",
          variant: "destructive",
        })
        return
      }

      if (room.players.length >= room.maxPlayers) {
        toast({
          title: "Room Full",
          description: "This room is already full",
          variant: "destructive",
        })
        return
      }

      if (room.status === "playing") {
        toast({
          title: "Game in Progress",
          description: "Cannot join a room with a game in progress",
          variant: "destructive",
        })
        return
      }

      router.push(`/room/${roomId}`)
    },
    [rooms, router, toast],
  )

  const joinRoomById = useCallback(() => {
    if (!joinRoomId.trim()) {
      toast({
        title: "Room ID Required",
        description: "Please enter a room ID to join",
        variant: "destructive",
      })
      return
    }

    joinRoom(joinRoomId)
    setJoinRoomId("")
  }, [joinRoomId, joinRoom, toast])

  const filteredRooms = rooms.filter(
    (room) =>
      room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.host.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const formatTimeAgo = (date: Date) => {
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
              <div>
                <Label htmlFor="room-name">Room Name</Label>
                <Input
                  id="room-name"
                  placeholder="My Chess Room"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && createRoom()}
                />
              </div>
              <Button onClick={createRoom} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Room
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
                <span>{rooms.filter((r) => r.status === "waiting").length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Playing:</span>
                <span>{rooms.filter((r) => r.status === "playing").length}</span>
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
                              room.status === "waiting"
                                ? "default"
                                : room.status === "playing"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {room.status}
                          </Badge>
                          {room.gameMode === "custom" && (
                            <Badge variant="outline" className="text-xs">
                              <Settings className="h-3 w-3 mr-1" />
                              Custom
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Crown className="h-3 w-3" />
                            {room.host}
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
                          onClick={() => joinRoom(room.id)}
                          disabled={room.players.length >= room.maxPlayers || room.status === "playing"}
                          size="sm"
                        >
                          {room.status === "waiting" ? "Join" : "Spectate"}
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
    </div>
  )
}
