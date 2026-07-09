const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/realtime-chat';
    if (process.env.NODE_ENV !== 'production') {
      console.log('Attempting to connect to MongoDB...');
    }
    const conn = await mongoose.connect(connUri);
    if (process.env.NODE_ENV !== 'production') {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    }
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error(`MongoDB Connection Error: ${error.message}`);
    }
    process.exit(1);
  }
};

module.exports = connectDB;
