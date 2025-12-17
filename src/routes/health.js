const express = require('express');
const router = express.Router();
const db = require('../config/database');
const ollamaService = require('../services/ollamaService');

router.get('/', async (req, res) => {
  try {
    const dbConnected = await db.checkConnection();
    const ollamaConnected = await ollamaService.checkConnection();

    const status = dbConnected && ollamaConnected ? 'healthy' : 'unhealthy';

    res.status(status === 'healthy' ? 200 : 503).json({
      status,
      database: dbConnected ? 'connected' : 'disconnected',
      ollama: ollamaConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
