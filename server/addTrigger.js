import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ path: './server/.env' });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

(async () => {
  try {
    const conn = await pool.getConnection();

    // Drop existing trigger if it exists
    await conn.query('DROP TRIGGER IF EXISTS mark_slot_booked_on_appointment');
    console.log('Dropped existing trigger.');

    // Create trigger: when an appointment is inserted, mark the related slot as booked
    const triggerSQL = `
      CREATE TRIGGER mark_slot_booked_on_appointment
      AFTER INSERT ON appointment
      FOR EACH ROW
      BEGIN
        -- Match the inserted appointment date to the availability's available_date
        -- Use the correct column name (available_date) that exists on doctor_availability
        UPDATE doctor_availability 
        SET is_booked = 1 
        WHERE doctor_id = NEW.doctor_id 
          AND DATE(available_date) >= DATE(NEW.appointment_date)
          AND DATE(available_date) <= DATE_ADD(DATE(NEW.appointment_date), INTERVAL 1 DAY)
          AND YEAR(available_date) = YEAR(NEW.appointment_date)
          AND MONTH(available_date) = MONTH(NEW.appointment_date)
          AND DAY(available_date) = DAY(NEW.appointment_date)
        LIMIT 1;
      END
    `;

    await conn.query(triggerSQL);
    console.log('✓ Trigger created successfully: mark_slot_booked_on_appointment');

    // Verify trigger was created
    const [triggers] = await conn.query(
      'SELECT TRIGGER_NAME FROM INFORMATION_SCHEMA.TRIGGERS WHERE TRIGGER_SCHEMA = ? AND TRIGGER_NAME LIKE ?',
      [process.env.DB_NAME, '%mark_slot_booked%']
    );
    console.log('Triggers found:', triggers);

    conn.release();
    console.log('\n✓ Migration completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
