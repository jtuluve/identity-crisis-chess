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
import { PrismaService } from "../../config/prisma.service";
import { WebSocketAuthGuard } from "../../common/guards/websocket-auth.guard";
import { GameService } from "./game.service";
import { WSCurrentUser } from "../../common/decorators/websocket-user.decorator";
import { AuthenticatedUser } from "../../common/interfaces/auth.interface";
import { PieceType } from "@prisma/client";

@WebSocketGateway({
  namespace: "/socket/game",
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
})
@UseGuards(WebSocketAuthGuard)
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger = new Logger(GameGateway.name);

  constructor(
    private db: PrismaService,
    private gameService: GameService
  ) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // === Events ===

  @SubscribeMessage("join-game")
  async handleJoinRoom(
    @MessageBody() gameId: string,
    @ConnectedSocket() client: Socket
  ): Promise<void> {
    const game = await this.db.game.findUnique({ where: { id: gameId } });
    if (!game) {
      this.logger.warn(`Join attempt to non-existent game: ${gameId}`);
      client.emit("join-error", { message: "Game not found" });
      return;
    }

    client.join(gameId);
    this.logger.log(`Client ${client.id} joined room: ${gameId}`);
    client.to(gameId).emit("user-joined", { userId: client.id });
  }

  @SubscribeMessage("leave-game")
  handleLeaveRoom(
    @MessageBody() gameId: string,
    @ConnectedSocket() client: Socket
  ): void {
    client.leave(gameId);
    this.logger.log(`Client ${client.id} left room: ${gameId}`);
    client.to(gameId).emit("user-left", { userId: client.id });
  }

  @SubscribeMessage("make-move")
  async handleMove(
    @MessageBody() data: { gameId: string; from: string; to: string, promotion?: PieceType },
    @ConnectedSocket() client: Socket,
    @WSCurrentUser() user: AuthenticatedUser
  ): Promise<void> {
    try {
      const result = await this.gameService.makeMove(
        data.gameId,
        data.from,
        data.to,
        user.id,
        data.promotion
      );

      this.logger.log(
        `Move in game ${data.gameId} from ${data.from} → ${data.to} by ${user.username}`
      );

      this.server.to(data.gameId).emit("move-made", {
        from: data.from,
        to: data.to,
        player: user.id,
        timestamp: new Date().toISOString(),
        boardState: result.move.boardState,
        turn: result.move.turn,
      });
    } catch (error: any) {
      this.logger.error(`Move error: ${error.message}`);
      client.emit("move-error", {
        message: error.message,
        gameId: data.gameId,
      });
    }
  }

  @SubscribeMessage("chat")
  handleChat(
    @MessageBody() data: { gameId: string; message: string },
    @ConnectedSocket() client: Socket
  ): void {
    this.logger.log(
      `Chat in ${data.gameId} from ${client.id}: ${data.message}`
    );

    client.to(data.gameId).emit("chat-message", {
      userId: client.id,
      message: data.message,
      timestamp: new Date().toISOString(),
    });
  }
}
