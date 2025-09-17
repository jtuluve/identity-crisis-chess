import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';
import { PrismaService } from './config/prisma.service';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { GameModule } from './modules/game/game.module';
import { RoomModule } from './modules/room/room.module';
import { BoardConfigModule } from './modules/boardconfig/boardconfig.module';
import { MatchmakingModule } from './modules/matchmaking/matchmaking.module';
import { DevtoolsModule } from '@nestjs/devtools-integration';

@Module({
  imports: [
    DevtoolsModule.register({
      http: process.env.NODE_ENV !== 'production',
    }),
    EventEmitterModule.forRoot(),
    AuthModule,
    UserModule,
    GameModule,
    RoomModule,
    BoardConfigModule,
    MatchmakingModule,
  ],
  controllers: [AppController],
  providers: [PrismaService],
})
export class AppModule {}
