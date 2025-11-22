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
    console.log('Seeding sample notifications...');
    const notifications = [
      ['Your appointment is confirmed', 'success'],
      ['Reminder: Vaccination due for Fluffy', 'info'],
      ['Payment received for appointment #102', 'success'],
      ['New service available: Pet Training', 'info'],
    ];

    for (const [msg, type] of notifications) {
      await pool.execute('INSERT INTO notifications (message, type, read_flag) VALUES (?, ?, ?)', [msg, type, 0]);
    }

    const [rows] = await pool.query('SELECT * FROM notifications');
    console.log('Total notifications:', rows.length);
    console.table(rows);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
})();
