import mongoose from 'mongoose';

import User from '../models/User.js';

const seedDatabase = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      // Create users (pre-save hook will hash the passwords automatically)
      await User.create([
        {
          name: 'Demo User',
          email: 'user@gmail.com',
          password: 'password123',
          role: 'user',
        },
        {
          name: 'Demo Admin',
          email: 'admin@gmail.com',
          password: 'password123',
          role: 'admin',
        }
      ]);
      console.log('Database successfully seeded with default user@gmail.com and admin@gmail.com accounts.');
    }
  } catch (error) {
    console.error(`Database seeding failed: ${error.message}`);
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskmanager', {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    process.env.USE_IN_MEMORY_DB = 'false';
    await seedDatabase();
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    console.warn('\n⚠️ [WARN] Could not connect to MongoDB. falling back to IN-MEMORY DEMO MODE.');
    console.warn('⚠️ In-Memory mode stores users and tasks in system memory. Data will reset on server restart.\n');
    process.env.USE_IN_MEMORY_DB = 'true';
  }
};

export default connectDB;
