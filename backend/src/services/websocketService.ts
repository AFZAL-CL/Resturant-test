import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: Server;

interface BroadcastMessage {
    type: string;
    payload: any;
    branchId?: string;
    userId?: string;
}

export const initWebSocket = (server: HttpServer) => {
    io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket: Socket) => {
        console.log('New Socket.IO client connected:', socket.id);

        // Handle joining rooms based on query params (e.g., for specific branch updates)
        const { branchId, userId, role } = socket.handshake.query;

        if (branchId) {
            socket.join(branchId as string);
            console.log(`Socket ${socket.id} joined branch ${branchId}`);
        }

        if (userId) {
            socket.join(userId as string);
            console.log(`Socket ${socket.id} joined user room ${userId}`);
        }

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    return io;
};

export const broadcast = (message: BroadcastMessage) => {
    if (!io) {
        console.warn('Socket.IO not initialized');
        return;
    }

    if (message.branchId) {
        // Broadcast to specific branch room
        io.to(message.branchId).emit(message.type, message.payload);
    }

    if (message.userId) {
        // Broadcast to specific user room
        io.to(message.userId).emit(message.type, message.payload);
    }

    if (!message.branchId && !message.userId) {
        // Broadcast to all if no specific target
        io.emit(message.type, message.payload);
    }
};
