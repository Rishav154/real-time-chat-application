const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      // Name is not strictly required for DMs (type: 'dm')
      required: [
        function () {
          return this.type === 'group';
        },
        'Room name is required for group chats',
      ],
    },
    type: {
      type: String,
      enum: ['group', 'dm'],
      default: 'group',
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // Optional, since DMs are initiated cooperatively rather than owned by a single creator
      required: [
        function () {
          return this.type === 'group';
        },
        'CreatedBy is required for group chats',
      ],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
roomSchema.index({ members: 1 });

const Room = mongoose.model('Room', roomSchema);
module.exports = Room;
