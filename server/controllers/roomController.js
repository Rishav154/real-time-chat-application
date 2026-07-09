const Room = require('../models/Room');
const User = require('../models/User');

// @desc    Get all rooms for current logged-in user
// @route   GET /api/rooms
// @access  Private
const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({ members: req.user._id })
      .populate('members', 'username email isOnline lastSeen')
      .sort({ updatedAt: -1 })
      .lean();

    const Message = require('../models/Message');
    for (let room of rooms) {
      room.unreadCount = await Message.countDocuments({
        room: room._id,
        readBy: { $ne: req.user._id }
      });
    }

    res.json(rooms);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new room (group or 1-to-1 dm)
// @route   POST /api/rooms
// @access  Private
const createRoom = async (req, res, next) => {
  const { name, type, members, recipientId } = req.body;

  try {
    // 1. Handle One-to-One Direct Messages (dm)
    if (type === 'dm') {
      if (!recipientId) {
        res.status(400);
        throw new Error('Recipient ID is required for direct messages');
      }

      // Check if recipient exists
      const recipient = await User.findById(recipientId);
      if (!recipient) {
        res.status(404);
        throw new Error('Recipient user not found');
      }

      // Check if DM room already exists between these two users
      let existingDm = await Room.findOne({
        type: 'dm',
        members: { $all: [req.user._id, recipientId], $size: 2 },
      }).populate('members', 'username email isOnline lastSeen');

      if (existingDm) {
        return res.json(existingDm);
      }

      // Create new DM room
      const newDm = await Room.create({
        type: 'dm',
        members: [req.user._id, recipientId],
      });

      const populatedDm = await Room.findById(newDm._id).populate(
        'members',
        'username email isOnline lastSeen'
      );
      return res.status(201).json(populatedDm);
    }

    // 2. Handle Group Chats
    if (!name) {
      res.status(400);
      throw new Error('Room name is required for group chats');
    }

    // Prepare members list (always include the creator)
    let groupMembers = [req.user._id];
    if (members && Array.isArray(members)) {
      // Filter out duplicate IDs or creator ID if already in the list
      const filteredMembers = members.filter(
        (mId) => mId.toString() !== req.user._id.toString()
      );
      groupMembers.push(...filteredMembers);
    }

    const newGroup = await Room.create({
      name,
      type: 'group',
      members: groupMembers,
      createdBy: req.user._id,
    });

    const populatedGroup = await Room.findById(newGroup._id).populate(
      'members',
      'username email isOnline lastSeen'
    );

    res.status(201).json(populatedGroup);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single room by ID
// @route   GET /api/rooms/:id
// @access  Private
const getRoomById = async (req, res, next) => {
  const roomId = req.params.id;

  try {
    const room = await Room.findById(roomId).populate(
      'members',
      'username email isOnline lastSeen'
    );

    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    // Check if user is a member of this room
    const isMember = room.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      res.status(403);
      throw new Error('Not authorized to access this room');
    }

    res.json(room);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all public group rooms that the user hasn't joined yet
// @route   GET /api/rooms/public
// @access  Private
const getPublicRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({
      type: 'group',
      members: { $ne: req.user._id },
    })
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json(rooms);
  } catch (error) {
    next(error);
  }
};

// @desc    Join a public group room
// @route   POST /api/rooms/:id/join
// @access  Private
const joinRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      res.status(404);
      throw new Error('Room not found');
    }

    if (room.type !== 'group') {
      res.status(400);
      throw new Error('Cannot join a private direct message');
    }

    // Add user to members if not already joined
    if (!room.members.includes(req.user._id)) {
      room.members.push(req.user._id);
      await room.save();
    }

    const populatedRoom = await Room.findById(room._id).populate(
      'members',
      'username email isOnline lastSeen'
    );

    res.json(populatedRoom);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRooms,
  createRoom,
  getRoomById,
  getPublicRooms,
  joinRoom,
};
