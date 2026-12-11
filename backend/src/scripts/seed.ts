import { connectDB, disconnectDB } from '../config/db';
import { eventService } from '../services/eventService';

async function run(): Promise<void> {
  await connectDB();
  const result = await eventService.seedDemoEvents();
  console.log(
    `Seed complete: inserted ${result.insertedCount}, skipped ${result.skippedCount} existing.`
  );
  await disconnectDB();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
