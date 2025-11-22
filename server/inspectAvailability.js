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
    console.log('\n=== doctor_availability table schema ===');
    const [schema] = await pool.query('DESCRIBE doctor_availability');
    console.table(schema);

    console.log('\n=== Sample availability slots (first 15) ===');
    const [slots] = await pool.query('SELECT * FROM doctor_availability LIMIT 15');
    console.table(slots);

    console.log('\n=== Availability per doctor ===');
    const [perDoc] = await pool.query(`
      SELECT doctor_id, COUNT(*) as slot_count, MIN(date) as earliest_date, MAX(date) as latest_date
      FROM doctor_availability
      GROUP BY doctor_id
      ORDER BY doctor_id
    `);
    console.table(perDoc);

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
})();
