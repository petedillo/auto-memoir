const express = require('express');
const router = express.Router();
const jobService = require('../services/jobService');

router.get('/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await jobService.getJobById(jobId);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({
      jobId: job.id,
      type: job.type,
      status: job.status,
      result: job.ollama_response,
      error: job.error_message,
      createdAt: job.created_at,
      updatedAt: job.updated_at
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
