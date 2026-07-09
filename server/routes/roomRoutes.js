const express = require('express');
const { getRooms, createRoom, getRoomById, getPublicRooms, joinRoom } = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(protect, getRooms)
  .post(protect, createRoom);

router.route('/public')
  .get(protect, getPublicRooms);

router.route('/:id')
  .get(protect, getRoomById);

router.route('/:id/join')
  .post(protect, joinRoom);

module.exports = router;
