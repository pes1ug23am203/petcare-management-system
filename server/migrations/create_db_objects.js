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
    console.log('Creating DB objects (procedure, triggers, function)...');

    // 1) Stored procedure: create_appointment
    await conn.query('DROP PROCEDURE IF EXISTS create_appointment');
    const proc = `
CREATE PROCEDURE create_appointment(
  IN p_ownerName VARCHAR(255),
  IN p_ownerEmail VARCHAR(255),
  IN p_ownerPhone VARCHAR(50),
  IN p_petName VARCHAR(255),
  IN p_petType VARCHAR(100),
  IN p_petBreed VARCHAR(100),
  IN p_petAge INT,
  IN p_petGender VARCHAR(20),
  IN p_doctorId INT,
  IN p_serviceId INT,
  IN p_slotId INT
)
BEGIN
  DECLARE v_customerId INT DEFAULT NULL;
  DECLARE v_petId INT DEFAULT NULL;
  DECLARE v_appointmentId INT DEFAULT NULL;
  DECLARE v_avail_date DATE;
  DECLARE v_start_time TIME;
  DECLARE v_appointment_datetime DATETIME;

  START TRANSACTION;

  SELECT customer_id INTO v_customerId FROM customer WHERE email = p_ownerEmail LIMIT 1;
  IF v_customerId IS NULL THEN
    INSERT INTO customer (name, email, phone) VALUES (p_ownerName, p_ownerEmail, p_ownerPhone);
    SET v_customerId = LAST_INSERT_ID();
  END IF;

  INSERT INTO pets (customer_id, name, type, breed, age, gender) VALUES (v_customerId, p_petName, p_petType, p_petBreed, p_petAge, p_petGender);
  SET v_petId = LAST_INSERT_ID();

  IF p_slotId IS NOT NULL AND p_slotId <> 0 THEN
    SELECT available_date, start_time INTO v_avail_date, v_start_time FROM doctor_availability WHERE availability_id = p_slotId LIMIT 1;
    SET v_appointment_datetime = STR_TO_DATE(CONCAT(DATE_FORMAT(v_avail_date, '%Y-%m-%d'), ' ', TIME_FORMAT(v_start_time, '%H:%i:%s')), '%Y-%m-%d %H:%i:%s');
  ELSE
    SET v_appointment_datetime = NOW();
  END IF;

  INSERT INTO appointment (pet_id, doctor_id, service_id, appointment_date, status) VALUES (v_petId, p_doctorId, p_serviceId, v_appointment_datetime, 'Scheduled');
  SET v_appointmentId = LAST_INSERT_ID();

  IF p_slotId IS NOT NULL AND p_slotId <> 0 THEN
    UPDATE doctor_availability SET is_booked = 1 WHERE availability_id = p_slotId;
  END IF;

  COMMIT;

  SELECT v_appointmentId AS appointment_id;
END
`;
    await conn.query(proc);
    console.log('Procedure create_appointment created');

    // 2) Trigger: unbook_slot_on_cancel
    await conn.query('DROP TRIGGER IF EXISTS unbook_slot_on_cancel');
    const trig1 = `
CREATE TRIGGER unbook_slot_on_cancel
AFTER UPDATE ON appointment
FOR EACH ROW
BEGIN
  IF NEW.status = 'Cancelled' AND OLD.status <> 'Cancelled' THEN
    UPDATE doctor_availability
    SET is_booked = 0
    WHERE doctor_id = NEW.doctor_id
      AND DATE(available_date) = DATE(NEW.appointment_date)
      AND is_booked = 1
    LIMIT 1;
  END IF;
END
`;
    await conn.query(trig1);
    console.log('Trigger unbook_slot_on_cancel created');

    // 3) Trigger: log_appointment_completion
    await conn.query('DROP TRIGGER IF EXISTS log_appointment_completion');
    const trig2 = `
CREATE TRIGGER log_appointment_completion
AFTER UPDATE ON appointment
FOR EACH ROW
BEGIN
  IF NEW.status = 'Completed' AND OLD.status <> 'Completed' THEN
    INSERT INTO pet_medical_history (pet_id, ` + "`date`" + `, note)
    VALUES (NEW.pet_id, DATE(NOW()), CONCAT('Appointment completed (id=', NEW.appointment_id, ') with doctor ', NEW.doctor_id));
  END IF;
END
`;
    await conn.query(trig2);
    console.log('Trigger log_appointment_completion created');

    // 4) Function: get_service_cost
    await conn.query('DROP FUNCTION IF EXISTS get_service_cost');
    const fn = `
CREATE FUNCTION get_service_cost(sid INT) RETURNS DECIMAL(10,2) DETERMINISTIC
RETURN (
  SELECT COALESCE(service_cost, cost, 0) FROM services WHERE service_id = sid LIMIT 1
);
`;
    await conn.query(fn);
    console.log('Function get_service_cost created');

    console.log('\nAll DB objects created successfully.');
  } catch (err) {
    console.error('Error creating DB objects:', err.message || err);
    process.exit(1);
  } finally {
    conn.release();
    await pool.end();
  }
})();
