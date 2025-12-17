const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const jobService = require('../services/jobService');

router.post('/', upload.single('picture'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No picture file provided' });
    }

    const job = await jobService.createJob('picture', req.file.path);

    res.status(201).json({
      jobId: job.id,
      status: job.status,
      type: job.type,
      createdAt: job.created_at
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
