import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { GameModule } from "../game/game.module";
import { RoomController } from "./room.controller";
import { RoomService } from "./room.service";
import { RoomGateway } from "./room.gateway";
import { PrismaService } from "../../config/prisma.service";

@Module({
  imports: [
    GameModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'very-secret-key',
    }),
  ],
  controllers: [RoomController],
  providers: [RoomService, RoomGateway, PrismaService],
  exports: [RoomService],
})
export class RoomModule {}
