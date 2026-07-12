const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const compression = require('compression');

// Load environment variables
dotenv.config();

// Connect to Database
const connectDB = require('./config/db');
connectDB();

// Import Routes
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const messageRoutes = require('./routes/messageRoutes');
const userRoutes = require('./routes/userRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const path = require('path');

// Import Middlewares
const { errorHandler } = require('./middleware/errorMiddleware');

// Import Socket Handler
const registerSocketHandler = require('./socket/socketHandler');

const app = express();
const server = http.createServer(app);

// CORS settings
const corsOptions = {
  origin: process.env.CLIENT_URL,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(compression());
app.use(express.json());

// Mount REST Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Basic health check route
app.get('/', (req, res) => {
  res.send('Real-time Chat API Server is running...');
});

// Keepalive endpoint for cron jobs
app.get('/api/keepalive', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is alive' });
});

// Handle undefined routes
app.use((req, res, next) => {
  res.status(404);
  next(new Error(`Not Found - ${req.originalUrl}`));
});

// Global Centralized Error Handler
app.use(errorHandler);

// Socket.io Setup
const io = socketio(server, {
  cors: corsOptions,
});

// Register Socket handlers
registerSocketHandler(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`Server running on port ${PORT}`);
  }
});
