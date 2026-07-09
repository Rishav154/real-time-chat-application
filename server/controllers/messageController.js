const Message = require('../models/Message');
const Room = require('../models/Room');

// @desc    Get all messages for a specific room
// @route   GET /api/messages/:roomId
// @access  Private
const getMessages = async (req, res, next) => {
  const { roomId } = req.params;

  try {
    // 1. Verify that the room exists
    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    // 2. Security validation: Verify the requesting user is a member of this room
    const isMember = room.members.some(
      (mId) => mId.toString() === req.user._id.toString()
    );
    if (!isMember) {
      res.status(403);
      throw new Error('Not authorized to access messages in this room');
    }

    // 3. Mark messages as read by this user
    await Message.updateMany(
      { room: roomId, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    // 4. Query all messages inside this room and populate sender details
    const messages = await Message.find({ room: roomId })
      .populate('sender', 'username email isOnline lastSeen')
      .sort({ createdAt: -1 })
      .limit(200);

    // Reverse so oldest messages appear first in chat stream
    res.json(messages.reverse());
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
};
