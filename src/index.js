require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');

const socketHandler = require('./websocket/socketHandler');
const processorService = require('./services/processorService');
const errorHandler = require('./middleware/errorHandler');

const healthRoute = require('./routes/health');
const audioRoute = require('./routes/audio');
const pictureRoute = require('./routes/picture');
const jobRoute = require('./routes/job');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/health', healthRoute);
app.use('/api/audio', audioRoute);
app.use('/api/picture', pictureRoute);
app.use('/api/job', jobRoute);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/test.html'));
});

app.use(errorHandler);

socketHandler.initialize(server);

processorService.start(5000);

setInterval(() => {
  processorService.cleanupOldJobs(24);
}, 3600000);

server.listen(PORT, () => {
  console.log('=================================');
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Ollama host: ${process.env.OLLAMA_HOST}:${process.env.OLLAMA_PORT}`);
  console.log('=================================');
  console.log('API Endpoints:');
  console.log(`  GET  http://localhost:${PORT}/api/health`);
  console.log(`  POST http://localhost:${PORT}/api/audio`);
  console.log(`  POST http://localhost:${PORT}/api/picture`);
  console.log(`  GET  http://localhost:${PORT}/api/job/:jobId`);
  console.log('=================================');
  console.log(`WebSocket: ws://localhost:${PORT}`);
  console.log(`Test UI: http://localhost:${PORT}`);
  console.log('=================================');
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  processorService.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  processorService.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
