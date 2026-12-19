import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export function initializeSocket(server: HTTPServer) {
  io = new SocketIOServer(server, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join incident room
    socket.on('join:incident', (incidentId: string) => {
      socket.join(`incident:${incidentId}`);
      console.log(`Socket ${socket.id} joined incident ${incidentId}`);
    });

    // Leave incident room
    socket.on('leave:incident', (incidentId: string) => {
      socket.leave(`incident:${incidentId}`);
    });

    // Location update
    socket.on('location:update', (data) => {
      if (data.incidentId) {
        socket.to(`incident:${data.incidentId}`).emit('location:update', data);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

export function emitToIncident(incidentId: string, event: string, data: any) {
  if (io) {
    io.to(`incident:${incidentId}`).emit(event, data);
  }
}
