import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri:
    process.env.NODE_ENV === 'test'
      ? process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/event_booking_test'
      : process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_booking',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
