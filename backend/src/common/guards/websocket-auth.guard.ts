import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';
import { JwtPayload } from '../interfaces/auth.interface';
import { PrismaService } from '../../config/prisma.service';

@Injectable()
export class WebSocketAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      const token = this.extractTokenFromSocket(client);

      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      const payload = this.jwtService.verify<JwtPayload>(token);
      
      // Fetch user from database to ensure they still exist
      const user = await this.prisma.user.findUnique({
        where: { id: payload.id }
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Attach user to socket for later use
      client.data.user = {
        id: user.id,
        username: user.username,
        email: user.email
      };

      return true;
    } catch (error) {
      throw new UnauthorizedException('Authentication failed');
    }
  }

  private extractTokenFromSocket(client: Socket): string | null {
    // Try multiple ways to get the token from the WebSocket connection
    
    // 1. From auth object in handshake
    const authToken = client.handshake?.auth?.token;
    if (authToken) {
      return authToken.startsWith('Bearer ') ? authToken.substring(7) : authToken;
    }

    // 2. From query parameters
    const queryToken = client.handshake?.query?.token;
    if (queryToken && typeof queryToken === 'string') {
      return queryToken.startsWith('Bearer ') ? queryToken.substring(7) : queryToken;
    }

    // 3. From headers
    const headerToken = client.handshake?.headers?.authorization;
    if (headerToken) {
      return headerToken.startsWith('Bearer ') ? headerToken.substring(7) : headerToken;
    }

    return null;
  }
}
