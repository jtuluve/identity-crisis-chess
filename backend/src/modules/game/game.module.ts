import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { GameService } from "./game.service";
import { GameController } from "./game.controller";
import { GameGateway } from "./game.gateway";
import { PrismaService } from "../../config/prisma.service";
import { PrismaModule } from "../../config/prisma.module";

@Module({
    imports: [
        JwtModule.register({
            secret: process.env.JWT_SECRET || 'your-secret-key',
        }),
        PrismaModule
    ],
    controllers: [GameController],
    providers: [GameService, GameGateway, PrismaService],
    exports: [GameService],
})
export class GameModule {}
