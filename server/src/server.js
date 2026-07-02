const http = require('http');
const { Server } = require('socket.io');
const createApp = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');
const { initSocket } = require('./socket');

async function start() {
  await connectDB();

  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: { origin: env.clientUrl, methods: ['GET', 'POST'], credentials: true },
  });

  initSocket(io);

  server.listen(env.port, () => {
    console.log(`🚀 ChatFlow server running on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
