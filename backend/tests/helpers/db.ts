import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../../src/config/db';

export async function setupTestDB(): Promise<void> {
  await connectDB();
}

export async function clearTestDB(): Promise<void> {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

export async function teardownTestDB(): Promise<void> {
  await clearTestDB();
  await disconnectDB();
}
