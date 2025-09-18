// frontend/hooks/use-room-socket.ts
import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/lib/auth/auth-context';
import { Room, RoomSocketEvents, CreateRoomRequest } from '@/types/room.types';
import { API_BASE_URL } from '@/constants/api.constants';

interface RoomSocketHook {
  socket: Socket<RoomSocketEvents, RoomSocketEvents> | null;
  isConnected: boolean;
  rooms: Room[];
  currentRoom: Room | null;
  error: string | null;
  createRoom: (data: CreateRoomRequest) => void;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  getRooms: () => void;
  getRoom: (roomId: string) => void;
  setReady: (roomId: string, ready: boolean) => void;
}

const ROOM_SOCKET_URL = `${API_BASE_URL}/socket/room`;

export const useRoomSocket = (): RoomSocketHook => {
  const { isAuthenticated, refreshToken } = useAuth();
  const [socket, setSocket] = useState<Socket<RoomSocketEvents, RoomSocketEvents> | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<Socket<RoomSocketEvents, RoomSocketEvents> | null>(null);

  const connect = useCallback(() => {
    if (!isAuthenticated) {
      setError('Authentication required to connect to room socket.');
      return;
    }

    const token = localStorage.getItem('accessToken'); // Assuming token is stored here
    if (!token) {
      setError('Access token not found.');
      return;
    }

    const newSocket: Socket<RoomSocketEvents, RoomSocketEvents> = io(ROOM_SOCKET_URL, {
      extraHeaders: {
        Authorization: `Bearer ${token}`,
      },
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      setError(null);
      console.log('Room socket connected');
      // Request initial list of rooms upon connection
      newSocket.emit('getRooms');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Room socket disconnected');
      setCurrentRoom(null); // Clear current room on disconnect
    });

    newSocket.on('connect_error', async (err) => {
      console.error('Room socket connection error:', err.message);
      setError(`Connection error: ${err.message}`);
      if (err.message === 'Unauthorized' && isAuthenticated) {
        try {
          await refreshToken(); // Attempt to refresh token
          newSocket.io.opts.extraHeaders = {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          };
          newSocket.connect(); // Reconnect with new token
        } catch (refreshErr) {
          console.error('Failed to refresh token:', refreshErr);
          setError('Authentication expired. Please log in again.');
        }
      }
    });

    // --- Event Listeners from Backend ---
    newSocket.on('roomCreated', (room) => {
      console.log('Room created:', room);
      setRooms((prev) => [...prev, room]);
      setCurrentRoom(room); // Automatically set as current room
    });

    newSocket.on('roomJoined', (room) => {
      console.log('Joined room:', room);
      setCurrentRoom(room);
      // Update rooms list if necessary (e.g., player count changed)
      setRooms((prev) => prev.map((r) => (r.id === room.id ? room : r)));
    });

    newSocket.on('roomLeft', (room) => {
      console.log('Left room:', room);
      if (currentRoom?.id === room.id) {
        setCurrentRoom(null);
      }
      // Update rooms list (e.g., player count changed or room deleted)
      setRooms((prev) => prev.filter((r) => r.id !== room.id));
    });

    newSocket.on('room-update', (room) => {
      console.log('Room updated:', room);
      if (currentRoom?.id === room.id) {
        setCurrentRoom(room);
      }
      setRooms((prev) => prev.map((r) => (r.id === room.id ? room : r)));
    });

    newSocket.on('rooms-list-updated', (updatedRooms) => {
      console.log('Rooms list updated:', updatedRooms);
      if (updatedRooms) {
        setRooms(updatedRooms);
      } else {
        // If no rooms provided, request full list
        newSocket.emit('getRooms');
      }
    });

    newSocket.on('roomDetails', (room) => {
      console.log('Room details received:', room);
      setCurrentRoom(room);
    });

    newSocket.on('game-start', (data) => {
      console.log('Game started:', data);
      // Handle game start, e.g., redirect to game page
      // router.push(`/game/${data.gameId}`);
    });

    newSocket.on('error', (message) => {
      console.error('Socket error:', message);
      setError(message);
    });

    newSocket.on('readyStatusUpdated', (room) => {
      console.log('Ready status updated:', room);
      if (currentRoom?.id === room.id) {
        setCurrentRoom(room);
      }
      setRooms((prev) => prev.map((r) => (r.id === room.id ? room : r)));
    });

    setSocket(newSocket);
    socketRef.current = newSocket;
  }, [isAuthenticated, refreshToken, currentRoom?.id]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      setSocket(null);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated, connect, disconnect]);

  // --- Emitters to Backend ---
  const emitCreateRoom = useCallback((data: CreateRoomRequest) => {
    if (socket) {
      socket.emit('createRoom', data);
    }
  }, [socket]);

  const emitJoinRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('joinRoom', roomId);
    }
  }, [socket]);

  const emitLeaveRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('leaveRoom', roomId);
    }
  }, [socket]);

  const emitGetRooms = useCallback(() => {
    if (socket) {
      socket.emit('getRooms');
    }
  }, [socket]);

  const emitGetRoom = useCallback((roomId: string) => {
    if (socket) {
      socket.emit('getRoom', roomId);
    }
  }, [socket]);

  const emitSetReady = useCallback((roomId: string, ready: boolean) => {
    if (socket) {
      socket.emit('setReady', { roomId, ready });
    }
  }, [socket]);

  return {
    socket,
    isConnected,
    rooms,
    currentRoom,
    error,
    createRoom: emitCreateRoom,
    joinRoom: emitJoinRoom,
    leaveRoom: emitLeaveRoom,
    getRooms: emitGetRooms,
    getRoom: emitGetRoom,
    setReady: emitSetReady,
  };
};