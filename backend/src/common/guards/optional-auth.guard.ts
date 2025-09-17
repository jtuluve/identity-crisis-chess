import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  // Override handleRequest to allow requests without authentication
  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    // If there's no user but no error either, it means no token was provided
    // Allow the request to proceed without authentication
    if (!user && !err) {
      return null;
    }
    
    // If there's an error (invalid token), still throw it
    if (err) {
      throw err;
    }
    
    return user;
  }
}
