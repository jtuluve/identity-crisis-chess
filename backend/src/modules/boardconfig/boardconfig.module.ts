import { forwardRef, Module } from "@nestjs/common";
import { BoardConfigController } from "./boardconfig.controller";
import { BoardConfigService } from "./boardconfig.service";
import { GameModule } from "../game/game.module";
import { PrismaModule } from "../../config/prisma.module";

@Module({
  imports: [GameModule, PrismaModule],
  controllers: [BoardConfigController],
  providers: [BoardConfigService],
})
export class BoardConfigModule {}
