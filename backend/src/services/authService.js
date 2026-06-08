import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';
import { generateToken } from '../utils/token.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

// In-memory database array for offline fallback demo mode
const inMemoryUsers = [];

// Seed the in-memory DB with demo credentials on startup
const seedInMemoryDB = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    
    inMemoryUsers.push({
      _id: '651a2b3c4d5e6f7a8b9c0d1e',
      name: 'Demo User',
      email: 'user@gmail.com',
      password: hashedPassword,
      role: 'user',
      createdAt: new Date(),
    });
    
    inMemoryUsers.push({
      _id: '651a2b3c4d5e6f7a8b9c0d1f',
      name: 'Demo Admin',
      email: 'admin@gmail.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
    });
    console.log('In-Memory database seeded with demo credentials (user@gmail.com, admin@gmail.com).');
  } catch (error) {
    console.error('Error seeding in-memory users:', error.message);
  }
};

seedInMemoryDB();

export const registerUser = async (name, email, password, role) => {
  // Check if we are running in-memory demo mode
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const existingUser = inMemoryUsers.find((u) => u.email === email.toLowerCase());
    if (existingUser) {
      throw new ErrorResponse('User already exists with this email', 400);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'user',
      createdAt: new Date(),
    };

    inMemoryUsers.push(newUser);
    const token = generateToken(newUser._id);

    return {
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
      token,
    };
  }

  // Standard MongoDB execution
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ErrorResponse('User already exists with this email', 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

export const loginUser = async (email, password) => {
  if (!email || !password) {
    throw new ErrorResponse('Please provide email and password', 400);
  }

  // Check if we are running in-memory demo mode
  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const user = inMemoryUsers.find((u) => u.email === email.toLowerCase());
    if (!user) {
      throw new ErrorResponse('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new ErrorResponse('Invalid email or password', 401);
    }

    const token = generateToken(user._id);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  // Standard MongoDB execution
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ErrorResponse('Invalid email or password', 401);
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ErrorResponse('Invalid email or password', 401);
  }

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

// Helper for auth middleware to find in-memory users
export const findUserByIdInMemory = (id) => {
  return inMemoryUsers.find((u) => u._id === id);
};
