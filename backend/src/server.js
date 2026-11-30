import dotenv from 'dotenv';
// Trigger restart now
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5006;
let server;

const startServer = async () => {
  try {
    // Ensure database connects before accepting incoming traffic
    await connectDB();

    // Start the Express server
    server = app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    }).on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Error: Port ${PORT} is already in use.`);
        console.error(`💡 Solution: Run 'lsof -ti:${PORT} | xargs kill -9' in your terminal and restart.\n`);
        process.exit(1);
      }
    });
  } catch (err) {
    console.error('❌ Server startup aborted because MongoDB connection failed.');
    process.exit(1);
  }
};

// Graceful shutdown logic (critical for Windows/Nodemon/macOS)
const gracefulShutdown = () => {
  console.log('Shutting down server...');
  if (server) {
    server.close(() => {
      console.log('Server closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

startServer();
