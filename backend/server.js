import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import db from './database.js';
import playerRoutes from './routes/player.js';
import gameRoutes from './routes/game.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Routes (before static serving)
app.use('/api/player', playerRoutes);
app.use('/api/game', gameRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend in production (after API routes)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'public')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });
}

async function start() {
  await db.init();
  console.log('Database initialized');

  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;

  app.listen(PORT, () => {
    console.log(`
  ============================================
       TBATE RPG - Server Running
  ============================================
    Port: ${PORT}
    AI:   ${hasApiKey ? 'Claude API ready' : 'No API key (add ANTHROPIC_API_KEY to .env)'}
  ============================================
    `);
  });
}

start();
