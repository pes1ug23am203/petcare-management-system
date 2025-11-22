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
    console.log('\n=== Customer Table Schema ===');
    const [customerSchema] = await conn.query('DESCRIBE customer');
    console.table(customerSchema);
    
    console.log('\n=== Sample Customer Data ===');
    const [customers] = await conn.query('SELECT * FROM customer LIMIT 5');
    console.table(customers);
    
    conn.release();
    pool.end();
  } catch (err) {
    console.error('Error:', err);
  }
})();
