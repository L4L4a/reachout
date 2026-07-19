import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb } from './db';
import { register, login, authenticate, checkLimit } from './auth';
import { generateOutreach } from './generate';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// auth routes
app.post('/auth/register', register);
app.post('/auth/login', login);

// get current user
app.get('/auth/me', authenticate, (req, res) => {
  res.json((req as any).user);
});

// generate outreach — protected + rate limited
app.post('/generate', authenticate, checkLimit, generateOutreach);

const PORT = process.env.PORT || 3001;

async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`reachout server running on port ${PORT}`);
  });
}

start();