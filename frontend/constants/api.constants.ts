export const API_ENDPOINTS = {
  AUTH: '/auth',
  USERS: '/users',
  GAMES: '/games',
  ROOMS: '/rooms',
  MATCHMAKING: '/matchmaking',
  BOARD_CONFIGS: '/board-configs',
} as const

// TODO: dlt if not used
// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const

// Token storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
} as const

// Request timeouts (in milliseconds)
export const TIMEOUTS = {
  DEFAULT: 10000,
  UPLOAD: 30000,
  LONG_POLLING: 60000,
} as const

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000'