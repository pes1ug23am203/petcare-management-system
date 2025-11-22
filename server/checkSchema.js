import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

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

    const conn = await pool.getConnection();
    const [schema] = await conn.query('DESCRIBE appointment');
    console.log('Appointment Table Schema:');
    console.table(schema);
    
    conn.release();
    pool.end();
  } catch (err) {
    console.error('Error:', err);
  }
})();
