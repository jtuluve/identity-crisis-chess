export interface JwtPayload {
  id: string;
  username: string;
  iat?: number;
  exp?: number;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthenticatedUser extends User {
  // Additional properties can be added here if needed
}

export interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}
