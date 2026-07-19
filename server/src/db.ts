import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function initDb(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      plan VARCHAR(10) DEFAULT 'free',
      generations_today INTEGER DEFAULT 0,
      last_reset_date DATE DEFAULT CURRENT_DATE,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS generations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id),
      company_name VARCHAR(255),
      role_name VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  console.log('database ready');
}

// reset daily generation count if it's a new day
export async function checkAndResetDaily(userId: string): Promise<void> {
  await pool.query(`
    UPDATE users
    SET generations_today = 0, last_reset_date = CURRENT_DATE
    WHERE id = $1 AND last_reset_date < CURRENT_DATE
  `, [userId]);
}