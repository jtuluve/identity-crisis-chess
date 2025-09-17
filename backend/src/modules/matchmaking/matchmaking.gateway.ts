import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { MatchmakingService, MatchFound } from './matchmaking.service';
import { WebSocketAuthGuard } from '../../common/guards/websocket-auth.guard';
import { WSCurrentUser } from '../../common/decorators/websocket-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/auth.interface';
import { OnEvent } from '@nestjs/event-emitter';

@WebSocketGateway({
  namespace: '/socket/matchmaking',
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
@UseGuards(WebSocketAuthGuard)
export class MatchmakingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('MatchmakingGateway');

  constructor(private matchmakingService: MatchmakingService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to matchmaking: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected from matchmaking: ${client.id}`);
    
    // Remove player from queue if they disconnect
    const user = client.data?.user;
    if (user) {
      this.matchmakingService.leaveQueue(user.id);
    }
  }

  @SubscribeMessage('join-queue')
  async handleJoinQueue(
    @MessageBody() data: { boardConfigId?: string },
    @ConnectedSocket() client: Socket,
    @WSCurrentUser() user: AuthenticatedUser,
  ) {
    try {
      const queuedPlayer = {
        userId: user.id,
        username: user.username,
        socketId: client.id,
        boardConfigId: data.boardConfigId,
        queuedAt: new Date(),
      };

      const match = await this.matchmakingService.joinQueue(queuedPlayer);

      if (match) {
        // Match found immediately
        this.notifyMatchFound(match);
      } else {
        // Player added to queue, send queue status
        const position = this.matchmakingService.getPlayerQueuePosition(user.id);
        client.emit('queue-joined', {
          position,
          message: 'Looking for opponents...',
        });

        // Send periodic queue updates
        this.sendQueueUpdate(client, user.id);
      }
    } catch (error) {
      this.logger.error(`Error joining queue: ${error.message}`);
      client.emit('queue-error', {
        message: 'Failed to join matchmaking queue',
      });
    }
  }

  @SubscribeMessage('leave-queue')
  handleLeaveQueue(
    @ConnectedSocket() client: Socket,
    @WSCurrentUser() user: AuthenticatedUser,
  ) {
    const removed = this.matchmakingService.leaveQueue(user.id);
    
    if (removed) {
      client.emit('queue-left', {
        message: 'Left matchmaking queue',
      });
      this.logger.log(`Player ${user.username} left matchmaking queue`);
    }
  }

  @SubscribeMessage('queue-status')
  handleQueueStatus(
    @ConnectedSocket() client: Socket,
    @WSCurrentUser() user: AuthenticatedUser,
  ) {
    const status = this.matchmakingService.getQueueStatus();
    const position = this.matchmakingService.getPlayerQueuePosition(user.id);
    
    client.emit('queue-status', {
      ...status,
      yourPosition: position,
    });
  }

  // Event listener for when matches are found
  @OnEvent('match.found')
  handleMatchFound(match: MatchFound) {
    this.notifyMatchFound(match);
  }

  private notifyMatchFound(match: MatchFound) {
    const { players, gameId } = match;

    // Notify both players
    this.server.to(players.white.socketId).emit('match-found', {
      gameId,
      yourColor: 'white',
      opponent: {
        username: players.black.username,
        color: 'black',
      },
    });

    this.server.to(players.black.socketId).emit('match-found', {
      gameId,
      yourColor: 'black',
      opponent: {
        username: players.white.username,
        color: 'white',
      },
    });

    this.logger.log(`Match notification sent for game ${gameId}`);
  }

  private sendQueueUpdate(client: Socket, userId: string) {
    // Send periodic updates about queue position
    const interval = setInterval(() => {
      const position = this.matchmakingService.getPlayerQueuePosition(userId);
      
      if (position === null) {
        // Player is no longer in queue
        clearInterval(interval);
        return;
      }

      client.emit('queue-update', {
        position,
        playersInQueue: this.matchmakingService.getQueueStatus().playersInQueue,
      });
    }, 5000); // Update every 5 seconds

    // Clean up interval when client disconnects
    client.on('disconnect', () => {
      clearInterval(interval);
    });
  }

  // Admin endpoint to get overall queue statistics
  @SubscribeMessage('admin-queue-stats')
  handleAdminQueueStats(@ConnectedSocket() client: Socket) {
    // You might want to add admin authentication here
    const status = this.matchmakingService.getQueueStatus();
    client.emit('admin-queue-stats', status);
  }
}
