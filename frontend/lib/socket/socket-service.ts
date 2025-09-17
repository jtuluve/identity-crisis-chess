import { io, Socket } from 'socket.io-client'
import { authService } from '../auth/auth-service'

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export interface SocketEventCallbacks {
  [event: string]: (...args: any[]) => void
}

class SocketService {
  private sockets: Map<string, Socket> = new Map()

  private createSocket(namespace: string): Socket {
    const token = authService.getAccessToken()
    
    const socket = io(`${SOCKET_URL}${namespace}`, {
      auth: {
        token,
      },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    // Handle auth errors
    socket.on('connect_error', (error) => {
      console.error(`Socket connection error for ${namespace}:`, error)
      if (error.message.includes('unauthorized')) {
        // Try to refresh token and reconnect
        authService.refreshAccessToken().then(() => {
          socket.auth = { token: authService.getAccessToken() }
          socket.connect()
        }).catch(() => {
          authService.logout()
        })
      }
    })

    socket.on('connect', () => {
      console.log(`Connected to ${namespace}`)
    })

    socket.on('disconnect', (reason) => {
      console.log(`Disconnected from ${namespace}:`, reason)
    })

    return socket
  }

  getSocket(namespace: string): Socket {
    if (!this.sockets.has(namespace)) {
      const socket = this.createSocket(namespace)
      this.sockets.set(namespace, socket)
    }
    return this.sockets.get(namespace)!
  }

  disconnectSocket(namespace: string): void {
    const socket = this.sockets.get(namespace)
    if (socket) {
      socket.disconnect()
      this.sockets.delete(namespace)
    }
  }

  disconnectAll(): void {
    this.sockets.forEach((socket, namespace) => {
      socket.disconnect()
    })
    this.sockets.clear()
  }

  // Game socket methods
  getGameSocket(): Socket {
    return this.getSocket('/socket/game')
  }

  // Matchmaking socket methods
  getMatchmakingSocket(): Socket {
    return this.getSocket('/socket/matchmaking')
  }

  // Room socket methods
  getRoomSocket(): Socket {
    return this.getSocket('/socket/room')
  }
}

export const socketService = new SocketService()
