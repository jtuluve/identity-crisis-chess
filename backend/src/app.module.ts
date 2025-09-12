import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { SocketGateway } from './websocket/socket.gateway';
import { PrismaService } from './config/prisma.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [SocketGateway, PrismaService],
})
export class AppModule {}
