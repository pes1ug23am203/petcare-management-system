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
    console.log('Clearing old slots...');
    await pool.query('DELETE FROM doctor_availability');

    console.log('Seeding availability slots for doctors 1-10...');
    const today = new Date();
    const slots = [];

    // For each doctor (1-10), create availability for the next 7 days, 3 slots per day
    for (let docId = 1; docId <= 10; docId++) {
      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const date = new Date(today);
        date.setDate(date.getDate() + dayOffset);
        const dateStr = date.toISOString().split('T')[0];

        // Morning, afternoon, evening slots
        slots.push([docId, dateStr, '09:00:00', '10:00:00', 0]);
        slots.push([docId, dateStr, '14:00:00', '15:00:00', 0]);
        slots.push([docId, dateStr, '18:00:00', '19:00:00', 0]);
      }
    }

    console.log(`Inserting ${slots.length} slots...`);
    for (const slot of slots) {
      await pool.execute(
        'INSERT INTO doctor_availability (doctor_id, available_date, start_time, end_time, is_booked) VALUES (?, ?, ?, ?, ?)',
        slot
      );
    }

    console.log('Seed completed. Verifying...');
    const [count] = await pool.query('SELECT COUNT(*) as cnt FROM doctor_availability');
    console.log('Total slots in DB:', count[0].cnt);

    const [sample] = await pool.query('SELECT * FROM doctor_availability LIMIT 10');
    console.log('\nSample slots:');
    console.table(sample);

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
})();
