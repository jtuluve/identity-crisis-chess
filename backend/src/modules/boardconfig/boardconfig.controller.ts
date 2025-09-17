import { Body, Controller, Get, Logger, Post, UseGuards } from "@nestjs/common";
import { BoardConfigService } from "./boardconfig.service";
import { JwtAuthGuard } from "../../common/guards/auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@Controller("boardconfig")
export class BoardConfigController {
  constructor(private boardConfigService: BoardConfigService) {}

  @Post("")
  @UseGuards(JwtAuthGuard)
  async createConfig(@Body() body: any, @CurrentUser("id") userId: string) {
    try {
      let res = await this.boardConfigService.createConfig({
        ...body,
        createdBy: { connect: { id: userId } },
      });

      return {
        success: true,
        data: { id: res.id },
        message: "Board Config created successfully.",
      };
    } catch (err) {
      Logger.error(err);
      return { success: false, message: "Error creating board config." };
    }
  }

  @Get("/my-configs")
  @UseGuards(JwtAuthGuard)
  async getMyConfigs(@CurrentUser("id") userId: string) {
    try {
      const configs = await this.boardConfigService.findAllByUserId(userId);
      return { success: true, data: configs };
    } catch (err) {
      Logger.error(err);
      return { success: false, message: "Error fetching board configs." };
    }
  }
}
