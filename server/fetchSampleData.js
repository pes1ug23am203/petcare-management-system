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

    const [pets] = await pool.query('SELECT * FROM pets LIMIT 10');
    console.log('pets sample:', pets);

    const [doctors] = await pool.query('SELECT * FROM doctors LIMIT 10');
    console.log('doctors sample:', doctors);

    await pool.end();
  } catch (err) {
    console.error('Error fetching sample data', err);
    process.exit(1);
  }
})();
