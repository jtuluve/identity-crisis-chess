import { Module } from "@nestjs/common";
import { BoardConfigController } from "./boardconfig.controller";
import { BoardConfigService } from "./boardconfig.service";
import { GameModule } from "../game/game.module";


@Module({
    imports: [GameModule],
    controllers: [BoardConfigController],
    providers: [BoardConfigService],
})
export class BoardConfigModule {}