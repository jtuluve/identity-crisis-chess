import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Socket } from 'socket.io';
import { AuthenticatedUser } from '../interfaces/auth.interface';

export const WSCurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, ctx: ExecutionContext): AuthenticatedUser | any => {
    const client: Socket = ctx.switchToWs().getClient();
    const user = client.data?.user;

    if (!user) {
      return null;
    }

    return data ? user?.[data] : user;
  },
);
