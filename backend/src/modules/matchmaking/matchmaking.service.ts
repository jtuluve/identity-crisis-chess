import { Injectable, Logger } from '@nestjs/common';
import { GameService } from '../game/game.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface QueuedPlayer {
  userId: string;
  username: string;
  socketId: string;
  boardConfigId?: string;
  queuedAt: Date;
}

export interface MatchFound {
  gameId: string;
  players: {
    white: { id: string; username: string; socketId: string };
    black: { id: string; username: string; socketId: string };
  };
}

@Injectable()
export class MatchmakingService {
  private queue: Map<string, QueuedPlayer> = new Map();
  private readonly logger = new Logger(MatchmakingService.name);

  constructor(
    private gameService: GameService,
    private eventEmitter: EventEmitter2
  ) {}

  /**
   * Add player to matchmaking queue
   */
  async joinQueue(player: QueuedPlayer): Promise<MatchFound | null> {
    // Remove player if already in queue
    if (this.queue.has(player.userId)) {
      this.queue.delete(player.userId);
    }

    this.queue.set(player.userId, {
      ...player,
      queuedAt: new Date()
    });

    this.logger.log(`Player ${player.username} joined matchmaking queue`);

    // Try to find a match immediately
    return await this.tryFindMatch(player);
  }

  /**
   * Remove player from queue
   */
  leaveQueue(userId: string): boolean {
    const removed = this.queue.delete(userId);
    if (removed) {
      this.logger.log(`Player removed from matchmaking queue: ${userId}`);
    }
    return removed;
  }

  /**
   * Try to find a match for the given player
   */
  private async tryFindMatch(currentPlayer: QueuedPlayer): Promise<MatchFound | null> {
    // Look for another player in queue (excluding current player)
    for (const [userId, queuedPlayer] of this.queue.entries()) {
      if (userId === currentPlayer.userId) continue;

      // Check if players are compatible (same board config or both default)
      if (this.arePlayersCompatible(currentPlayer, queuedPlayer)) {
        // Remove both players from queue
        this.queue.delete(currentPlayer.userId);
        this.queue.delete(queuedPlayer.userId);

        // Create game
        const match = await this.createMatch(currentPlayer, queuedPlayer);
        
        this.logger.log(`Match found: ${currentPlayer.username} vs ${queuedPlayer.username}`);
        
        // Emit match found event
        this.eventEmitter.emit('match.found', match);
        
        return match;
      }
    }

    return null; // No match found yet
  }

  /**
   * Check if two players can be matched together
   */
  private arePlayersCompatible(player1: QueuedPlayer, player2: QueuedPlayer): boolean {
    // For now, match players with same board config or both using default
    const config1 = player1.boardConfigId || 'default';
    const config2 = player2.boardConfigId || 'default';
    
    return config1 === config2;
  }

  /**
   * Create a game between two matched players
   */
  private async createMatch(player1: QueuedPlayer, player2: QueuedPlayer): Promise<MatchFound> {
    // Randomly assign colors
    const players = [player1, player2].sort(() => Math.random() - 0.5);
    const whitePlayer = players[0];
    const blackPlayer = players[1];

    // Use board config from either player, or get/create default if none specified
    let finalBoardConfigId = player1.boardConfigId || player2.boardConfigId;

    // If no board config specified, try to get or create a default one
    if (!finalBoardConfigId) {
      finalBoardConfigId = await this.getOrCreateDefaultBoardConfig();
    }

    // Create game with players
    const game = await this.gameService.createGameWithPlayers(
      finalBoardConfigId,
      whitePlayer.userId,
      blackPlayer.userId
    );

    return {
      gameId: game.id,
      players: {
        white: {
          id: whitePlayer.userId,
          username: whitePlayer.username,
          socketId: whitePlayer.socketId
        },
        black: {
          id: blackPlayer.userId,
          username: blackPlayer.username,
          socketId: blackPlayer.socketId
        }
      }
    };
  }

  /**
   * Get or create a default board configuration for matchmaking
   */
  private async getOrCreateDefaultBoardConfig(): Promise<string | null> {
    // For now, return null to create a game without a specific board config
    // This will use the default board state and standard chess rules
    return null;
  }

  /**
   * Get current queue status
   */
  getQueueStatus() {
    return {
      playersInQueue: this.queue.size,
      players: Array.from(this.queue.values()).map(player => ({
        username: player.username,
        queuedAt: player.queuedAt,
        waitTime: Date.now() - player.queuedAt.getTime()
      }))
    };
  }

  /**
   * Get player's position in queue
   */
  getPlayerQueuePosition(userId: string): number | null {
    const players = Array.from(this.queue.entries()).sort((a, b) => 
      a[1].queuedAt.getTime() - b[1].queuedAt.getTime()
    );
    
    const position = players.findIndex(([id]) => id === userId);
    return position === -1 ? null : position + 1;
  }

  /**
   * Update player socket ID (for reconnections)
   */
  updatePlayerSocket(userId: string, newSocketId: string): boolean {
    const player = this.queue.get(userId);
    if (player) {
      player.socketId = newSocketId;
      return true;
    }
    return false;
  }
}
