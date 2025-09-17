import { Controller, Get, UseGuards, Param } from "@nestjs/common";
import { GameService } from "./game.service";
import { JwtAuthGuard } from "../../common/guards/auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/interfaces/auth.interface";

@Controller("game")
@UseGuards(JwtAuthGuard)
export class GameController {
  constructor(private gameService: GameService) {}
  
  @Get(":id")
  async getGame(
    @Param("id") id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return await this.gameService.getFullGameById(id);
  }

  @Get()
  async getAllGames(@CurrentUser() user: AuthenticatedUser) {
    return await this.gameService.getAllGames();
  }
}
