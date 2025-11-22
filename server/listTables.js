import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config({ path: './server/.env' });

(async () => {
  try {
    const pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    });
    const [rows] = await pool.query("SHOW TABLES");
    console.log(rows);
    await pool.end();
  } catch (err) {
    console.error('Error listing tables', err);
    process.exit(1);
  }
})();
