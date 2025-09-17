import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { Logger, UseGuards } from "@nestjs/common";
import { GameService } from "../game/game.service";
import { WebSocketAuthGuard } from "../../common/guards/websocket-auth.guard";
import { WSCurrentUser } from "../../common/decorators/websocket-user.decorator";
import { AuthenticatedUser } from "../../common/interfaces/auth.interface";
import { Turn } from "@prisma/client";

interface Player {
  id: string;
  userId: string;
  username: string;
  ready: boolean;
}

interface Room {
  id: string;
  boardConfigId: string;
  players: Player[];
}

@WebSocketGateway({
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  namespace: "/socket/room",
})
@UseGuards(WebSocketAuthGuard)
export class RoomGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger("RoomGateway");

  // Track all rooms
  private rooms: Map<string, Room> = new Map();

  constructor(private gameService: GameService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.removePlayerFromRooms(client.id);
  }

  private removePlayerFromRooms(clientId: string) {
    for (const [roomId, room] of this.rooms.entries()) {
      const index = room.players.findIndex((p) => p.id === clientId);
      if (index !== -1) {
        const player = room.players[index];
        room.players.splice(index, 1);
        this.logger.log(`Player ${player.username} removed from room ${roomId}`);
        this.server.to(roomId).emit("room-update", room);

        // If room is empty, delete it
        if (room.players.length === 0) {
          this.rooms.delete(roomId);
          this.logger.log(`Room ${roomId} deleted`);
        }
        break;
      }
    }
  }

  @SubscribeMessage("join-room")
  handleJoinRoom(
    @MessageBody()
    { roomId, boardConfigId }: { roomId: string; boardConfigId: string },
    @ConnectedSocket() client: Socket,
    @WSCurrentUser() user: AuthenticatedUser
  ) {
    let room = this.rooms.get(roomId);

    // Create room if not exists
    if (!room) {
      room = { id: roomId, players: [], boardConfigId };
      this.rooms.set(roomId, room);
    }

    // Check if player is already in the room
    const existingPlayer = room.players.find(p => p.userId === user.id);
    if (existingPlayer) {
      // Update socket ID in case of reconnection
      existingPlayer.id = client.id;
      client.join(roomId);
      this.server.to(roomId).emit("room-update", room);
      return;
    }

    if (room.players.length >= 2) {
      client.emit("room-full", roomId);
      this.logger.warn(`Room ${roomId} is full`);
      return;
    }

    // Add player
    room.players.push({ 
      id: client.id, 
      userId: user.id,
      username: user.username,
      ready: false 
    });
    client.join(roomId);
    this.logger.log(`Player ${user.username} joined room ${roomId}`);

    this.server.to(roomId).emit("room-update", room);
  }

  @SubscribeMessage("leave-room")
  handleLeaveRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: Socket
  ) {
    client.leave(roomId);
    this.removePlayerFromRooms(client.id);
  }

  @SubscribeMessage("set-ready")
  async handleSetReady(
    @MessageBody() { roomId, ready }: { roomId: string; ready: boolean },
    @ConnectedSocket() client: Socket,
    @WSCurrentUser() user: AuthenticatedUser
  ) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    const player = room.players.find((p) => p.userId === user.id);
    if (player) {
      player.ready = ready;
      this.logger.log(`Player ${user.username} ready state: ${ready}`);
    }

    this.server.to(roomId).emit("room-update", room);

    // Check if both players are ready
    if (room.players.length === 2 && room.players.every((p) => p.ready)) {
      this.logger.log(`Room ${roomId} is ready to start`);

      // Randomly assign colors to players
      const shuffledPlayers = [...room.players].sort(() => Math.random() - 0.5);
      const whitePlayer = shuffledPlayers[0];
      const blackPlayer = shuffledPlayers[1];

      // Create game with proper player assignments
      const game = await this.gameService.createGameWithPlayers(
        room.boardConfigId,
        whitePlayer.userId,
        blackPlayer.userId
      );

      this.logger.log(`Game ${game.id} created with ${whitePlayer.username} (white) vs ${blackPlayer.username} (black)`);

      // Emit game start with player color assignments
      this.server.to(roomId).emit("game-start", {
        gameId: game.id,
        players: {
          white: { id: whitePlayer.userId, username: whitePlayer.username },
          black: { id: blackPlayer.userId, username: blackPlayer.username }
        }
      });

      // Clean up room after game starts
      this.rooms.delete(roomId);
    }
  }
}
