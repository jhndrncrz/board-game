import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { setupSockets } from './features/realtime';
import { config } from './config';

const app = express();

// Restrict CORS to configured origins
const allowedOrigins = config.corsOrigin.split(',').map(o => o.trim());
app.use(cors({ origin: allowedOrigins }));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});

setupSockets(io);

server.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
  console.log(`CORS allowed origins: ${allowedOrigins.join(', ')}`);
});
