import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`BiteBox API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start BiteBox server:', err.message);
    console.error('Hint: Set MONGODB_URI in server/.env to a running MongoDB instance or MongoDB Atlas URI.');
    process.exit(1);
  }
}

startServer();
