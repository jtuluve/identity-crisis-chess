import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "../../common/guards/auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthenticatedUser } from "../../common/interfaces/auth.interface";
import { PrismaService } from "../../config/prisma.service";

interface LoginDto {
  username: string;
  password: string;
}

interface RegisterDto {
  username: string;
  password: string;
  email?: string;
}

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService, private db: PrismaService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const existingUser = await this.db.user.findUnique({
      where: { username: loginDto.username },
    });

    if (!existingUser) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = this.authService.comparePasswords(
      loginDto.password,
      existingUser.password
    );

    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }
    const user = {
      id: existingUser.id,
      username: loginDto.username,
    };

    const tokens = await this.authService.generateTokens(user);

    return {
      user,
      ...tokens,
    };
  }

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    const hashedPassword = await this.authService.hashPassword(
      registerDto.password
    );

    const user = await this.db.user.create({
      data: {
        username: registerDto.username,
        password: hashedPassword,
        email: registerDto.email,
      },
    });

    const tokens = await this.authService.generateTokens(user);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      ...tokens,
    };
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() body: { refreshToken: string }) {
    try {
      const payload = await this.authService.verifyToken(body.refreshToken);
      const tokens = await this.authService.generateTokens({
        id: payload.id,
        username: payload.username,
      });

      return tokens;
    } catch (error) {
      return { error: "Invalid refresh token" };
    }
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return {
      user,
    };
  }
}
