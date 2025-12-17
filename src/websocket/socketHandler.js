const { Server } = require('socket.io');

class SocketHandler {
  constructor() {
    this.io = null;
    this.subscriptions = new Map();
  }

  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);

      socket.emit('connected', {
        message: 'Connected to Ollama API WebSocket',
        socketId: socket.id
      });

      socket.on('subscribe', (data) => {
        const { jobId } = data;
        if (jobId) {
          socket.join(jobId);
          console.log(`Socket ${socket.id} subscribed to job ${jobId}`);

          if (!this.subscriptions.has(jobId)) {
            this.subscriptions.set(jobId, new Set());
          }
          this.subscriptions.get(jobId).add(socket.id);

          socket.emit('subscribed', { jobId });
        }
      });

      socket.on('unsubscribe', (data) => {
        const { jobId } = data;
        if (jobId) {
          socket.leave(jobId);
          console.log(`Socket ${socket.id} unsubscribed from job ${jobId}`);

          if (this.subscriptions.has(jobId)) {
            this.subscriptions.get(jobId).delete(socket.id);
            if (this.subscriptions.get(jobId).size === 0) {
              this.subscriptions.delete(jobId);
            }
          }

          socket.emit('unsubscribed', { jobId });
        }
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.subscriptions.forEach((sockets, jobId) => {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            this.subscriptions.delete(jobId);
          }
        });
      });
    });

    return this.io;
  }

  emitJobStatus(jobId, status) {
    if (this.io) {
      this.io.to(jobId).emit('job:status', { jobId, status });
      console.log(`Emitted status update for job ${jobId}: ${status}`);
    }
  }

  emitJobProgress(jobId, progress, message) {
    if (this.io) {
      this.io.to(jobId).emit('job:progress', { jobId, progress, message });
      console.log(`Emitted progress for job ${jobId}: ${message}`);
    }
  }

  emitJobCompleted(jobId, result) {
    if (this.io) {
      this.io.to(jobId).emit('job:completed', { jobId, result });
      console.log(`Emitted completion for job ${jobId}`);
    }
  }

  emitJobFailed(jobId, error) {
    if (this.io) {
      this.io.to(jobId).emit('job:failed', { jobId, error });
      console.log(`Emitted failure for job ${jobId}: ${error}`);
    }
  }

  getIO() {
    return this.io;
  }
}

module.exports = new SocketHandler();
