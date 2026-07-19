import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool, checkAndResetDaily } from './db';
import { AuthRequest } from './types';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const FREE_DAILY_LIMIT = 5;

export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, name }: AuthRequest = req.body;

  if (!email || !password || !name) {
    res.status(400).json({ error: 'email, password and name are required' });
    return;
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    // give elvis pro access automatically
    const plan = email === 'elviskenneth123@gmail.com' ? 'pro' : 'free';

    const result = await pool.query(
      `INSERT INTO users (email, password, name, plan)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, name, plan, generations_today, created_at`,
      [email, hashed, name, plan]
    );

    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ token, user });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(409).json({ error: 'email already in use' });
      return;
    }
    res.status(500).json({ error: 'registration failed' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password }: AuthRequest = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'email and password are required' });
    return;
  }

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    const user = result.rows[0];
    if (!user) {
      res.status(401).json({ error: 'invalid credentials' });
      return;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      res.status(401).json({ error: 'invalid credentials' });
      return;
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, plan: user.plan } });
  } catch {
    res.status(500).json({ error: 'login failed' });
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    res.status(401).json({ error: 'no token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    await checkAndResetDaily(decoded.userId);

    const result = await pool.query(
      'SELECT id, email, name, plan, generations_today FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (!result.rows[0]) {
      res.status(401).json({ error: 'user not found' });
      return;
    }

    (req as any).user = result.rows[0];
    next();
  } catch {
    res.status(401).json({ error: 'invalid token' });
  }
}

export async function checkLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = (req as any).user;

  if (user.plan === 'pro') {
    next();
    return;
  }

  if (user.generations_today >= FREE_DAILY_LIMIT) {
    res.status(429).json({
      error: 'daily limit reached',
      message: `free plan allows ${FREE_DAILY_LIMIT} generations per day`,
      upgrade: 'upgrade to pro for unlimited generations',
    });
    return;
  }

  next();
}