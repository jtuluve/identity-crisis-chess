import { Controller, Get, UseGuards } from "@nestjs/common";
import { randomUUID } from "crypto";
import { JwtAuthGuard } from "../../common/guards/auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/interfaces/auth.interface";

@Controller("room")
@UseGuards(JwtAuthGuard)
export class RoomController {
  constructor() {}

  @Get("newroom")
  createRoom(@CurrentUser() user: AuthenticatedUser) {
    return { 
      success: true, 
      data: { 
        roomId: randomUUID(),
        createdBy: user.username
      } 
    };
  }
}
