const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Room = require('../models/Room');
const Message = require('../models/Message');

const registerSocketHandler = (io) => {
  // Authentication middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];
      
      if (!token) {
        return next(new Error('Authentication error: Token is required'));
      }

      // Strip "Bearer " if it's present
      const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
      
      const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET || 'fallback_secret');
      
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      // Attach user to the socket instance
      socket.user = user;
      next();
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Socket Auth Error:', error.message);
      }
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    if (process.env.NODE_ENV !== 'production') {
      console.log(`User connected: ${socket.user.username} (${userId})`);
    }

    // 1. Mark user as Online in DB
    await User.findByIdAndUpdate(userId, { isOnline: true });

    // 2. Join the user's private socket room (for receiving direct events/notifications)
    socket.join(userId);

    // 3. Broadcast status change to everyone
    socket.broadcast.emit('user_status', {
      userId,
      isOnline: true,
      lastSeen: new Date(),
    });

    // 4. Send the initial online users list to the newly connected user
    try {
      const onlineUsersList = await User.find({ isOnline: true }).select(
        'username email isOnline lastSeen'
      );
      socket.emit('onlineUsers', onlineUsersList);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Error fetching online users:', err.message);
      }
    }

    // --- EVENT HANDLERS ---

    // Join a room channel
    socket.on('joinRoom', (roomId) => {
      socket.join(roomId);
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Socket ${socket.id} (User: ${socket.user.username}) joined room: ${roomId}`);
      }
    });

    // Leave a room channel
    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      if (process.env.NODE_ENV !== 'production') {
        console.log(`Socket ${socket.id} (User: ${socket.user.username}) left room: ${roomId}`);
      }
    });

    // Handle group chat messages
    socket.on('chatMessage', async ({ roomId, text, type = 'text', imageUrl = '' }) => {
      try {
        if (type === 'text' && (!text || !text.trim())) return;

        // Save message to MongoDB
        const message = await Message.create({
          room: roomId,
          sender: userId,
          text: text ? text.trim() : '',
          type,
          imageUrl,
          readBy: [userId],
        });

        // Populate sender info
        const populatedMessage = await Message.findById(message._id).populate(
          'sender',
          'username email isOnline lastSeen'
        );

        // Update room's updatedAt timestamp
        await Room.findByIdAndUpdate(roomId, { updatedAt: new Date() });

        // Emit message to all sockets in the room channel
        io.to(roomId).emit('chatMessage', populatedMessage);
      } catch (err) {
        if (process.env.NODE_ENV !== 'production') {
          console.error('Error saving/sending chat message:', err.message);
        }
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle 1-to-1 private messages
    socket.on('privateMessage', async ({ recipientId, roomId, text, type = 'text', imageUrl = '' }) => {
      try {
        if (type === 'text' && (!text || !text.trim())) return;

        // Save message to MongoDB
        const message = await Message.create({
          room: roomId,
          sender: userId,
          text: text ? text.trim() : '',
          type,
          imageUrl,
          readBy: [userId],
        });

        // Populate sender info
        const populatedMessage = await Message.findById(message._id).populate(
          'sender',
          'username email isOnline lastSeen'
        );

        // Update room's updatedAt timestamp
        await Room.findByIdAndUpdate(roomId, { updatedAt: new Date() });

        // Emit message to both the sender and recipient's private socket rooms
        io.to(userId).to(recipientId).emit('privateMessage', populatedMessage);
      } catch (err) {
        if (process.env.NODE_ENV !== 'production') {
          console.error('Error saving/sending private message:', err.message);
        }
        socket.emit('error', { message: 'Failed to send private message' });
      }
    });

    // Handle typing indicators
    socket.on('typing', ({ roomId }) => {
      socket.to(roomId).emit('typing', {
        roomId,
        userId,
        username: socket.user.username,
      });
    });

    socket.on('stopTyping', ({ roomId }) => {
      socket.to(roomId).emit('stopTyping', {
        roomId,
        userId,
        username: socket.user.username,
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`User disconnected: ${socket.user.username} (${userId})`);
      }
      const disconnectTime = new Date();

      // Update user status in database to offline
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: disconnectTime,
      });

      // Broadcast user's offline status to all clients
      socket.broadcast.emit('user_status', {
        userId,
        isOnline: false,
        lastSeen: disconnectTime,
      });
    });
  });
};

module.exports = registerSocketHandler;
