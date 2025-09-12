import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello(): string {
    return "Welcome to the Game Server API!";
  }

  @Get('health')
  getHealth(): object {
    return { status: 'OK', timestamp: new Date().toISOString() };
  }
}
