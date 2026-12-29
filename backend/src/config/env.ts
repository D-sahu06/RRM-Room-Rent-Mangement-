import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || '5000',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/room_rent_db',
  // JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_key_room_rent_2026',
  JWT_SECRET: process.env.JWT_SECRET || '2606a3d89a347701543d230ddad3e1bff8a3ac6201ba4ab4fc81cb9237fce235',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  NODE_ENV: process.env.NODE_ENV || 'development'
};
