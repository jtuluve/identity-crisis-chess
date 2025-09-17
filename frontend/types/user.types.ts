/**
 * User types matching the Prisma User model
 */

export interface User {
  id: string
  username: string
  name?: string
  email: string
  password?: string // Only for internal use, never sent from API
  createdAt: Date | string
}

export interface PublicUser {
  id: string
  username: string
  name?: string
  createdAt: Date | string
}

export interface UserProfile extends PublicUser {
  // Additional profile information can be added here
}
