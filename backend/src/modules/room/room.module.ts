import { Module } from "@nestjs/common";
import { GameService } from "../game/game.service";
import { RoomController } from "./room.controller";
import { RoomService } from "./room.service";


@Module({
  imports: [GameService],
  controllers: [RoomController],
  providers: [RoomService],
})
export class RoomModule {}