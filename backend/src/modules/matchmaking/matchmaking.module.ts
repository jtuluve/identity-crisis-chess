import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JwtModule } from '@nestjs/jwt';
import { MatchmakingService } from './matchmaking.service';
import { MatchmakingController } from './matchmaking.controller';
import { MatchmakingGateway } from './matchmaking.gateway';
import { GameModule } from '../game/game.module';
import { BoardConfigModule } from '../boardconfig/boardconfig.module';
import { PrismaService } from '../../config/prisma.service';

@Module({
  imports: [
    GameModule,
    BoardConfigModule,
    EventEmitterModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
    }),
  ],
  controllers: [MatchmakingController],
  providers: [MatchmakingService, MatchmakingGateway, PrismaService],
  exports: [MatchmakingService],
})
export class MatchmakingModule {}
