"use client"

import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRoomSocket } from "@/hooks/use-room-socket"
import { CreateRoomRequest } from "@/types/room.types"

interface CreateRoomModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateRoomModal({ isOpen, onClose }: CreateRoomModalProps) {
  const { createRoom } = useRoomSocket()
  const { toast } = useToast()
  const [roomName, setRoomName] = useState("")
  const [maxPlayers, setMaxPlayers] = useState(2) // Default to 2
  const [boardConfigId, setBoardConfigId] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleCreateRoom = async () => {
    if (!roomName.trim()) {
      toast({
        title: "Room Name Required",
        description: "Please enter a name for your room",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      const request: CreateRoomRequest = {
        name: roomName,
        maxPlayers: maxPlayers,
      }
      if (boardConfigId.trim()) {
        request.boardConfigId = boardConfigId.trim()
      }
      
      createRoom(request);

      onClose();
      setRoomName("");
      setBoardConfigId("");
      setMaxPlayers(2);
    } catch (error: any) {
      toast({
        title: "Failed to Create Room",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Create New Room
          </DialogTitle>
          <DialogDescription>
            Set up your custom game room.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="room-name" className="text-right">
              Room Name
            </Label>
            <Input
              id="room-name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="My Awesome Chess Room"
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="board-config-id" className="text-right">
              Custom Board ID
            </Label>
            <Input
              id="board-config-id"
              value={boardConfigId}
              onChange={(e) => setBoardConfigId(e.target.value)}
              placeholder="Optional: Paste BoardConfig ID"
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreateRoom} disabled={isLoading}>
            {isLoading ? "Creating..." : "Create Room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
