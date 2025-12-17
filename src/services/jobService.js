const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

class JobService {
  async createJob(type, filePath) {
    const id = uuidv4();
    const query = `
      INSERT INTO jobs (id, type, status, file_path)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    try {
      const result = await db.query(query, [id, type, 'pending', filePath]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create job: ${error.message}`);
    }
  }

  async getJobById(jobId) {
    const query = 'SELECT * FROM jobs WHERE id = $1';

    try {
      const result = await db.query(query, [jobId]);
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Failed to get job: ${error.message}`);
    }
  }

  async updateJobStatus(jobId, status, errorMessage = null) {
    const query = `
      UPDATE jobs
      SET status = $1, error_message = $2
      WHERE id = $3
      RETURNING *
    `;

    try {
      const result = await db.query(query, [status, errorMessage, jobId]);
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Failed to update job status: ${error.message}`);
    }
  }

  async updateJobResponse(jobId, ollamaResponse, status = 'completed') {
    const query = `
      UPDATE jobs
      SET status = $1, ollama_response = $2
      WHERE id = $3
      RETURNING *
    `;

    try {
      const result = await db.query(query, [status, ollamaResponse, jobId]);
      return result.rows[0] || null;
    } catch (error) {
      throw new Error(`Failed to update job response: ${error.message}`);
    }
  }

  async getPendingJobs() {
    const query = `
      SELECT * FROM jobs
      WHERE status = 'pending'
      ORDER BY created_at ASC
    `;

    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get pending jobs: ${error.message}`);
    }
  }

  async deleteOldJobs(hoursOld = 24) {
    const query = `
      DELETE FROM jobs
      WHERE created_at < NOW() - INTERVAL '${hoursOld} hours'
      AND status IN ('completed', 'failed')
      RETURNING id
    `;

    try {
      const result = await db.query(query);
      return result.rows.length;
    } catch (error) {
      throw new Error(`Failed to delete old jobs: ${error.message}`);
    }
  }
}

module.exports = new JobService();
