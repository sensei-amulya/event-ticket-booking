import mongoose from 'mongoose';
import { env } from './env';

/** Connects Mongoose to the configured MongoDB instance. */
export async function connectDB(uri: string = env.mongoUri): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  await mongoose.connect(uri);
}

/** Disconnects Mongoose from MongoDB. */
export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
