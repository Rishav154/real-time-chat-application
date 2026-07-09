const User = require('../models/User');

// @desc    Search users by username or email
// @route   GET /api/users
// @access  Private
const getUsers = async (req, res, next) => {
  const searchQuery = req.query.search;

  try {
    let query = { _id: { $ne: req.user._id } }; // Exclude the current user

    if (searchQuery) {
      query.$or = [
        { username: { $regex: searchQuery, $options: 'i' } },
        { email: { $regex: searchQuery, $options: 'i' } },
      ];
    }

    const users = await User.find(query).select('username email isOnline lastSeen');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
};
