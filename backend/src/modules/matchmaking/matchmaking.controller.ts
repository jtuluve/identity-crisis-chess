import { Controller, Get, Post, Delete, UseGuards, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/auth.interface';
import { MatchmakingService } from './matchmaking.service';

@Controller('matchmaking')
@UseGuards(JwtAuthGuard)
export class MatchmakingController {
  constructor(private matchmakingService: MatchmakingService) {}

  @Get('queue/status')
  getQueueStatus(@CurrentUser() user: AuthenticatedUser) {
    const status = this.matchmakingService.getQueueStatus();
    const position = this.matchmakingService.getPlayerQueuePosition(user.id);
    
    return {
      ...status,
      yourPosition: position,
      isInQueue: position !== null,
    };
  }

  @Post('queue/join')
  async joinQueue(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { boardConfigId?: string; socketId: string }
  ) {
    const queuedPlayer = {
      userId: user.id,
      username: user.username,
      socketId: body.socketId,
      boardConfigId: body.boardConfigId,
      queuedAt: new Date(),
    };

    const match = await this.matchmakingService.joinQueue(queuedPlayer);
    
    if (match) {
      return {
        matchFound: true,
        gameId: match.gameId,
        players: match.players,
      };
    } else {
      const position = this.matchmakingService.getPlayerQueuePosition(user.id);
      return {
        matchFound: false,
        position,
        message: 'Added to matchmaking queue',
      };
    }
  }

  @Delete('queue/leave')
  leaveQueue(@CurrentUser() user: AuthenticatedUser) {
    const removed = this.matchmakingService.leaveQueue(user.id);
    
    return {
      success: removed,
      message: removed ? 'Left matchmaking queue' : 'Not in queue',
    };
  }
}
