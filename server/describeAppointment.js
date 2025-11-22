import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config({ path: './server/.env' });
(async () => {
  const pool = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  });
  try {
    const [desc] = await pool.query('DESCRIBE appointment');
    console.table(desc);
    const [sample] = await pool.query('SELECT * FROM appointment LIMIT 5');
    console.log('Sample rows:');
    console.table(sample);
  } catch (err) {
    console.error('Error', err.message);
  } finally {
    await pool.end();
  }
})();
