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

  const conn = await pool.getConnection();
  try {
    console.log('Creating notifications table and trigger...');

    await conn.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        message TEXT NOT NULL,
        type VARCHAR(50) DEFAULT 'info',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        read_flag TINYINT(1) DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Table notifications ensured');

    await conn.query('DROP TRIGGER IF EXISTS notify_on_appointment_insert');
    const trig = `
CREATE TRIGGER notify_on_appointment_insert
AFTER INSERT ON appointment
FOR EACH ROW
BEGIN
  INSERT INTO notifications (message, type) VALUES (CONCAT('New appointment scheduled (id=', NEW.appointment_id, ')'), 'success');
END
`;
    await conn.query(trig);
    console.log('Trigger notify_on_appointment_insert created');

    // Also create trigger for cancel and completion notifications
    await conn.query('DROP TRIGGER IF EXISTS notify_on_appointment_update');
    const trig2 = `
CREATE TRIGGER notify_on_appointment_update
AFTER UPDATE ON appointment
FOR EACH ROW
BEGIN
  IF NEW.status = 'Cancelled' AND OLD.status <> 'Cancelled' THEN
    INSERT INTO notifications (message, type) VALUES (CONCAT('Appointment (id=', NEW.appointment_id, ') was cancelled'), 'error');
  ELSEIF NEW.status = 'Completed' AND OLD.status <> 'Completed' THEN
    INSERT INTO notifications (message, type) VALUES (CONCAT('Appointment (id=', NEW.appointment_id, ') completed'), 'success');
  END IF;
END
`;
    await conn.query(trig2);
    console.log('Trigger notify_on_appointment_update created');

    console.log('Notifications migration done.');
  } catch (err) {
    console.error('Error creating notifications:', err.message || err);
    process.exit(1);
  } finally {
    conn.release();
    await pool.end();
  }
})();
