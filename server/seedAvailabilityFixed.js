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

    // Check current data
    console.log('\n=== Current Doctor Availability Data ===');
    const [currentData] = await conn.query('SELECT * FROM doctor_availability LIMIT 10');
    console.log(`Total records: ${(await conn.query('SELECT COUNT(*) as count FROM doctor_availability'))[0][0].count}`);
    console.table(currentData);

    // Clear old data
    await conn.query('DELETE FROM doctor_availability');
    console.log('\n✓ Cleared old availability data');

    // Calculate next week dates
    const today = new Date();
    const nextMonday = new Date(today);
    const dayOfWeek = today.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : (8 - dayOfWeek);
    nextMonday.setDate(today.getDate() + daysUntilMonday);

    console.log(`\nGenerating slots for next week starting: ${nextMonday.toDateString()}`);

    // Generate slots for 7 days (next week)
    const slots = [];
    const times = ['09:00:00', '10:00:00', '11:00:00', '14:00:00', '15:00:00', '16:00:00'];
    
    for (let day = 0; day < 7; day++) {
      const slotDate = new Date(nextMonday);
      slotDate.setDate(nextMonday.getDate() + day);
      const dateStr = slotDate.toISOString().split('T')[0];

      // For each doctor (1-10) and each time
      for (let doctorId = 1; doctorId <= 10; doctorId++) {
        for (const time of times) {
          slots.push([doctorId, dateStr, time, '01:00:00', 0]); // is_booked = 0
        }
      }
    }

    console.log(`\nInserting ${slots.length} availability slots...`);

    // Insert in batches
    for (let i = 0; i < slots.length; i += 100) {
      const batch = slots.slice(i, i + 100);
      const placeholders = batch.map(() => '(?, ?, ?, ?, ?)').join(',');
      const values = batch.flat();
      
      await conn.execute(
        `INSERT INTO doctor_availability (doctor_id, available_date, start_time, end_time, is_booked) VALUES ${placeholders}`,
        values
      );
    }

    console.log('✓ Availability slots inserted successfully!');

    // Show sample
    console.log('\n=== Sample of New Data ===');
    const [newData] = await conn.query(`
      SELECT * FROM doctor_availability 
      WHERE doctor_id IN (1, 2, 3) 
      ORDER BY available_date, start_time 
      LIMIT 20
    `);
    console.table(newData);

    console.log(`\n✓ Total slots now in database: ${(await conn.query('SELECT COUNT(*) as count FROM doctor_availability'))[0][0].count}`);

    conn.release();
    pool.end();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
