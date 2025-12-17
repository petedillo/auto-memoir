const jobService = require('./jobService');
const ollamaService = require('./ollamaService');
const socketHandler = require('../websocket/socketHandler');
const fs = require('fs').promises;

class ProcessorService {
  constructor() {
    this.isProcessing = false;
    this.processingInterval = null;
  }

  start(intervalMs = 5000) {
    if (this.processingInterval) {
      console.log('Processor already running');
      return;
    }

    console.log('Starting job processor...');
    this.processingInterval = setInterval(() => {
      this.processJobs();
    }, intervalMs);

    this.processJobs();
  }

  stop() {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
      console.log('Job processor stopped');
    }
  }

  async processJobs() {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;

    try {
      const pendingJobs = await jobService.getPendingJobs();

      if (pendingJobs.length === 0) {
        this.isProcessing = false;
        return;
      }

      console.log(`Found ${pendingJobs.length} pending job(s)`);

      for (const job of pendingJobs) {
        await this.processJob(job);
      }
    } catch (error) {
      console.error('Error processing jobs:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  async processJob(job) {
    const { id: jobId, type, file_path: filePath } = job;

    try {
      console.log(`Processing job ${jobId} (${type})`);

      await jobService.updateJobStatus(jobId, 'processing');
      socketHandler.emitJobStatus(jobId, 'processing');

      socketHandler.emitJobProgress(jobId, 10, 'Starting Ollama processing...');

      const result = await ollamaService.generate(filePath, type);

      await jobService.updateJobResponse(jobId, JSON.stringify(result), 'completed');

      socketHandler.emitJobProgress(jobId, 100, 'Processing complete');
      socketHandler.emitJobCompleted(jobId, result);

      console.log(`Job ${jobId} completed successfully`);

      await this.cleanupFile(filePath);
    } catch (error) {
      console.error(`Job ${jobId} failed:`, error);

      await jobService.updateJobStatus(jobId, 'failed', error.message);
      socketHandler.emitJobFailed(jobId, error.message);

      await this.cleanupFile(filePath);
    }
  }

  async cleanupFile(filePath) {
    try {
      await fs.unlink(filePath);
      console.log(`Cleaned up file: ${filePath}`);
    } catch (error) {
      console.error(`Failed to cleanup file ${filePath}:`, error.message);
    }
  }

  async cleanupOldJobs(hoursOld = 24) {
    try {
      const deletedCount = await jobService.deleteOldJobs(hoursOld);
      if (deletedCount > 0) {
        console.log(`Cleaned up ${deletedCount} old job(s)`);
      }
    } catch (error) {
      console.error('Error cleaning up old jobs:', error);
    }
  }
}

module.exports = new ProcessorService();
