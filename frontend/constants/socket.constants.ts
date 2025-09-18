// Socket namespaces
export const SOCKET_NAMESPACES = {
  GAME: '/game',
  MATCHMAKING: '/matchmaking', 
  ROOM: '/room',
} as const


// TODO: dlt if not used
export const SOCKET_OPTIONS = {
  RECONNECTION: true,
  RECONNECTION_ATTEMPTS: 5,
  RECONNECTION_DELAY: 1000,
  RECONNECTION_DELAY_MAX: 5000,
  TIMEOUT: 20000,
} as const
