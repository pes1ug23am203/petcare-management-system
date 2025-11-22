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

    // Clear old data
    await conn.query('DELETE FROM doctor_availability');
    console.log('✓ Cleared old availability data');

    // Calculate dates starting from today (Nov 20, 2025)
    const today = new Date(2025, 10, 20); // Month is 0-indexed, so 10 = November
    const slots = [];
    const times = ['09:00:00', '10:00:00', '11:00:00', '14:00:00', '15:00:00', '16:00:00'];
    
    // Generate slots for 14 days (2 weeks)
    for (let day = 0; day < 14; day++) {
      const slotDate = new Date(today);
      slotDate.setDate(today.getDate() + day);
      
      // Skip Sundays (day 0)
      if (slotDate.getDay() === 0) continue;
      
      const dateStr = slotDate.toISOString().split('T')[0];

      // For each doctor (1-10) and each time
      for (let doctorId = 1; doctorId <= 10; doctorId++) {
        for (let t = 0; t < times.length; t++) {
          // Randomly mark ~30% of slots as booked (simulating existing bookings/scratches)
          const isBooked = Math.random() < 0.3 ? 1 : 0;
          slots.push([doctorId, dateStr, times[t], '01:00:00', isBooked]);
        }
      }
    }

    console.log(`Inserting ${slots.length} availability slots (30% pre-booked)...`);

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

    // Show summary
    const [booked] = await conn.query('SELECT COUNT(*) as count FROM doctor_availability WHERE is_booked = 1');
    const [total] = await conn.query('SELECT COUNT(*) as count FROM doctor_availability');
    console.log(`Total slots: ${total[0].count}, Booked: ${booked[0].count}, Available: ${total[0].count - booked[0].count}`);

    conn.release();
    pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
