import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Set timezone to Asia/Yangon for all queries
pool.on('connect', (client) => {
  client.query("SET timezone = 'Asia/Yangon'");
});

export default pool;