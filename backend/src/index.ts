import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import mongoose from 'mongoose';
import path from 'path'; // Added path import
import { initWebSocket } from './services/websocketService';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = initWebSocket(httpServer);

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(cors());
// Configure Helmet to allow cross-origin images if necessary, essentially relaxing it for this dev setup
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(morgan('dev'));

// Static files
app.use('/assets', express.static(path.join(__dirname, '../public/assets')));

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

import authRoutes from './routes/authRoutes';
import branchRoutes from './routes/branchRoutes';
import tableRoutes from './routes/tableRoutes';
import reservationRoutes from './routes/reservationRoutes';
import menuRoutes from './routes/menuRoutes';
import orderRoutes from './routes/orderRoutes';
import invoiceRoutes from './routes/invoiceRoutes';
import deliveryRoutes from './routes/deliveryRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import loyaltyRoutes from './routes/loyaltyRoutes';
import notificationRoutes from './routes/notificationRoutes';

import driverRoutes from './routes/driverRoutes';

import userRoutes from './routes/userRoutes';

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/driver', driverRoutes);

export { io };
app.get('/', (req, res) => {
    res.send('Restaurant Booking API is running');
});

// Start Server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
// Server running - drivers added
