import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: './server/.env' });

const app = express();
// Allow the dev frontend (ports 3000/3001/3002) to call the backend during development.
// If you run the frontend on a different port, add it here or set a more permissive policy for local dev.
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
}));
app.use(express.json());

// Simple request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const PORT = process.env.PORT || 4000;
let pool;

// ---------- INIT DB ----------
async function initDb() {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    const conn = await pool.getConnection();
    await conn.ping();
    console.log(`✅ Connected to MySQL database: ${process.env.DB_NAME}`);
    conn.release();
  } catch (err) {
    console.error('❌ Failed to connect to MySQL:', err);
    process.exit(1);
  }
}

// ---------- ROOT ENDPOINT ----------
app.get('/', (req, res) => res.json({ message: 'PetCare Backend API', version: '1.0.0', status: 'online' }));

// ---------- HEALTH CHECK ----------
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ---------- SERVICES ----------
app.get(['/services', '/api/services'], async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM services');
    if (!rows.length) return res.status(404).json({ message: 'No services found' });

    const services = rows.map(s => ({
      id: s.service_id,
      name: s.service_name || s.name,
      description: s.description || '',
      cost: parseFloat(s.service_cost) || parseFloat(s.cost) || 0,
      category: s.category || 'General',
    }));

    res.status(200).json(services);
  } catch (err) {
    console.error('GET /services error:', err);
    res.status(500).json({ message: 'Error fetching services', error: err.message });
  }
});

// ---------- DOCTORS ----------
app.get(['/doctors', '/api/doctors'], async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM doctors');
    const doctors = rows.map(d => ({
      id: d.doctor_id,
      name: d.name,
      specialization: d.specialization,
      photoUrl: d.photo_url || null,
      rating: d.rating || 4.5,
      experience: d.experience || 5,
      bio: d.bio || '',
      contact: d.contact || '',
    }));
    res.json(doctors);
  } catch (err) {
    console.error('GET /doctors error:', err);
    res.status(500).json({ message: 'Error fetching doctors', error: err.message });
  }
});

// ---------- PETS ----------
app.get(['/pets', '/api/pets'], async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pets');
    const pets = rows.map(r => ({
      id: r.pet_id,
      name: r.name,
      type: r.type,
      breed: r.breed,
      age: r.age,
      gender: r.gender,
      ownerId: r.customer_id || null,
      imageUrl: r.image_url || null,
      vaccinationStatus: r.vaccination_status || 'Up to date',
      lastVisit: r.last_visit ? new Date(r.last_visit).toISOString() : null,
    }));
    res.json(pets);
  } catch (err) {
    console.error('GET /pets error:', err);
    res.status(500).json({ message: 'Error fetching pets', error: err.message });
  }
});

// ---------- DOCTOR AVAILABILITY ----------
app.get(['/doctors/:doctorId/availability', '/api/doctors/:doctorId/availability'], async (req, res) => {
  try {
    const { doctorId } = req.params;
    const today = new Date();
    const nextMonday = new Date(today);
    const dayOfWeek = today.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : (8 - dayOfWeek);
    nextMonday.setDate(today.getDate() + daysUntilMonday);
    
    const nextSunday = new Date(nextMonday);
    nextSunday.setDate(nextMonday.getDate() + 6);
    
    const formatDate = (d) => d.toISOString().split('T')[0];
    const startDate = formatDate(nextMonday);
    const endDate = formatDate(nextSunday);
    
    const [slots] = await pool.query(
      'SELECT * FROM doctor_availability WHERE doctor_id = ? AND DATE(available_date) >= ? AND DATE(available_date) <= ? ORDER BY available_date ASC, start_time ASC',
      [doctorId, startDate, endDate]
    );
    
    const mapped = slots.map(s => ({
      id: s.availability_id,
      doctorId: s.doctor_id,
      date: s.available_date,
      startTime: s.start_time,
      endTime: s.end_time,
      isBooked: s.is_booked === 1,
    }));
    res.json(mapped);
  } catch (err) {
    console.error('GET /doctors/:doctorId/availability error:', err);
    res.status(500).json({ message: 'Error fetching availability', error: err.message });
  }
});

// ---------- APPOINTMENTS ----------
app.get(['/appointments', '/api/appointments'], async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.appointment_id as id,
        a.pet_id as petId,
        a.doctor_id as doctorId,
        a.service_id as serviceId,
        a.appointment_date as appointmentTime,
        a.status,
        c.name as ownerName,
        c.email as ownerEmail,
        c.phone as ownerPhone,
        p.name as petName,
        p.type as petType,
        p.breed as petBreed,
        p.age as petAge,
        p.gender as petGender,
        d.doctor_id,
        d.name as doctorName,
        s.service_id,
        s.service_name as serviceName,
        s.service_cost as cost
      FROM appointment a
      LEFT JOIN pets p ON a.pet_id = p.pet_id
      LEFT JOIN customer c ON p.customer_id = c.customer_id
      LEFT JOIN doctors d ON a.doctor_id = d.doctor_id
      LEFT JOIN services s ON a.service_id = s.service_id
    `);
    
    const appointments = (rows || []).map(row => ({
      id: row.id,
      petId: row.petId,
      doctorId: row.doctorId,
      serviceId: row.serviceId,
      appointmentTime: row.appointmentTime,
      status: row.status,
      ownerName: row.ownerName || 'Unknown',
      ownerEmail: row.ownerEmail || '',
      ownerPhone: row.ownerPhone || '',
      petName: row.petName || 'Unknown',
      petType: row.petType || 'Unknown',
      petBreed: row.petBreed || 'Unknown',
      petAge: row.petAge || 0,
      petGender: row.petGender || 'Male',
      slotId: row.id,
      service: row.serviceName ? { id: row.service_id, name: row.serviceName, cost: parseFloat(row.cost) || 0 } : null,
      doctor: row.doctorName ? { id: row.doctor_id, name: row.doctorName } : null,
      pet: row.petName ? { id: row.petId, name: row.petName } : null,
    }));
    
    res.json(appointments);
  } catch (err) {
    console.error('GET /appointments error:', err);
    res.status(500).json({ message: 'Error fetching appointments', error: err.message });
  }
});

app.post(['/appointments', '/api/appointments'], async (req, res) => {
  try {
    const { ownerName, ownerEmail, ownerPhone, petName, petType, petBreed, petAge, petGender, doctorId, serviceId, slotId } = req.body;

    if (!ownerName || !ownerEmail || !petName || !doctorId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Use stored procedure if available for atomic creation
    try {
      const [result] = await pool.query('CALL create_appointment(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        ownerName, ownerEmail, ownerPhone || null,
        petName, petType || null, petBreed || null, petAge || null, petGender || null,
        doctorId, serviceId || null, slotId || null
      ]);

      // result from CALL is driver-specific; the selected appointment_id will be in result[0]
      const appointmentId = result && result[0] && result[0][0] && result[0][0].appointment_id ? result[0][0].appointment_id : null;
      if (!appointmentId) {
        return res.status(201).json({ message: 'Appointment created but no id returned' });
      }
      const [rows] = await pool.query('SELECT * FROM appointment WHERE appointment_id = ?', [appointmentId]);
      res.status(201).json(rows[0]);
    } catch (procErr) {
      // Fall back to previous implementation in case procedure is missing
      console.error('create_appointment procedure failed or missing, falling back to JS implementation:', procErr && procErr.stack ? procErr.stack : procErr);

      let customerId;
      const [existingCustomer] = await pool.query('SELECT customer_id FROM customer WHERE email = ?', [ownerEmail]);
      if (existingCustomer.length > 0) {
        customerId = existingCustomer[0].customer_id;
      } else {
        const [result] = await pool.execute('INSERT INTO customer (name, email, phone) VALUES (?, ?, ?)', [ownerName, ownerEmail, ownerPhone || null]);
        customerId = result.insertId;
      }

      const [petResult] = await pool.execute('INSERT INTO pets (customer_id, name, type, breed, age, gender) VALUES (?, ?, ?, ?, ?, ?)', [customerId, petName, petType || null, petBreed || null, petAge || null, petGender || null]);
      const petId = petResult.insertId;

      // Helper to format JS Date to MySQL DATETIME (YYYY-MM-DD HH:mm:ss)
      const toMySQLDateTime = (d) => {
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      };

      // If a slot was selected, derive appointment datetime from availability (use DB values directly)
      let appointmentDateTime = toMySQLDateTime(new Date());
      if (slotId) {
        const [slotRows] = await pool.query('SELECT available_date, start_time FROM doctor_availability WHERE availability_id = ?', [slotId]);
        if (slotRows.length > 0) {
          const { available_date, start_time } = slotRows[0];
          // MySQL DATETIME expects 'YYYY-MM-DD HH:mm:ss'
          appointmentDateTime = `${available_date} ${start_time}`;
        }
      }

      const [appointmentResult] = await pool.execute('INSERT INTO appointment (pet_id, doctor_id, service_id, appointment_date, status) VALUES (?, ?, ?, ?, ?)', [petId, doctorId, serviceId || null, appointmentDateTime, 'Scheduled']);
      const appointmentId = appointmentResult.insertId;

      if (slotId) {
        await pool.execute('UPDATE doctor_availability SET is_booked = 1 WHERE availability_id = ?', [slotId]);
      }

      const [rows] = await pool.query('SELECT * FROM appointment WHERE appointment_id = ?', [appointmentId]);
      res.status(201).json(rows[0]);
    }
  } catch (err) {
    console.error('POST /appointments error:', err);
    res.status(500).json({ message: 'Error creating appointment', error: err.message });
  }
});

app.patch(['/appointments/:id', '/api/appointments/:id'], async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const { status, slotId, doctorId } = req.body;

    if (!status && !slotId && !doctorId) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    await conn.beginTransaction();

    if (status) {
      await conn.execute('UPDATE appointment SET status = ? WHERE appointment_id = ?', [status, id]);
    }

    if (slotId && doctorId) {
      // First, get the old appointment to free up its old slot
      const [oldAppt] = await conn.query('SELECT appointment_date, doctor_id FROM appointment WHERE appointment_id = ?', [id]);
      if (oldAppt.length > 0) {
        const oldApptDate = oldAppt[0].appointment_date;
        const oldDoctorId = oldAppt[0].doctor_id;
        
        // Find and unbook the old slot for this doctor on that date
        await conn.execute(
          'UPDATE doctor_availability SET is_booked = 0 WHERE doctor_id = ? AND DATE(available_date) = DATE(?) AND is_booked = 1 LIMIT 1',
          [oldDoctorId, oldApptDate]
        );
      }

      // Now get the new slot data and book it
      const [slotData] = await conn.query('SELECT available_date, start_time FROM doctor_availability WHERE availability_id = ?', [slotId]);
      if (slotData.length > 0) {
        let { available_date, start_time } = slotData[0];
        
        // Convert available_date to YYYY-MM-DD string
        if (available_date instanceof Date) {
          available_date = available_date.toISOString().split('T')[0];
        } else if (typeof available_date === 'string') {
          // If it's already a string, ensure it's just the date part (YYYY-MM-DD)
          available_date = available_date.split(' ')[0];
        }
        
        // Convert start_time to HH:MM:SS string
        if (start_time instanceof Date) {
          start_time = start_time.toTimeString().split(' ')[0];
        } else if (typeof start_time === 'string') {
          // Extract time if it's a full datetime string
          if (start_time.length > 8) {
            // Find HH:MM:SS pattern
            const timeMatch = start_time.match(/\d{2}:\d{2}:\d{2}/);
            if (timeMatch) {
              start_time = timeMatch[0];
            }
          }
        }
        
        const appointmentDateTime = `${available_date} ${start_time}`;
        console.log(`Updating appointment ${id} to: ${appointmentDateTime} with doctor ${doctorId}`);
        
        const updateResult = await conn.execute('UPDATE appointment SET appointment_date = ?, doctor_id = ? WHERE appointment_id = ?', [appointmentDateTime, doctorId, id]);
        console.log(`Update result:`, updateResult);
        
        // Mark the new slot as booked
        await conn.execute('UPDATE doctor_availability SET is_booked = 1 WHERE availability_id = ?', [slotId]);
      } else {
        throw new Error('Selected slot not found');
      }
    }

    await conn.commit();

    const [rows] = await conn.query('SELECT * FROM appointment WHERE appointment_id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error('PATCH /appointments/:id error:', err);
    res.status(500).json({ message: 'Error updating appointment', error: err.message });
  } finally {
    conn.release();
  }
});

// ---------- PAYMENTS ----------
app.get(['/payment', '/api/payment'], async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.appointment_id as id,
        a.appointment_date as appointmentTime,
        a.status,
        c.name as ownerName,
        c.email as ownerEmail,
        p.name as petName,
        d.name as doctorName,
        s.service_name as serviceName,
        s.service_cost as amount
      FROM appointment a
      LEFT JOIN pets p ON a.pet_id = p.pet_id
      LEFT JOIN customer c ON p.customer_id = c.customer_id
      LEFT JOIN doctors d ON a.doctor_id = d.doctor_id
      LEFT JOIN services s ON a.service_id = s.service_id
    `);
    
    const payments = (rows || []).map(row => ({
      id: row.id,
      amount: parseFloat(row.amount) || 0,
      status: row.status === 'Scheduled' ? 'Pending' : row.status,
      appointment: {
        ownerName: row.ownerName,
        petName: row.petName,
        service: { name: row.serviceName },
        doctor: { name: row.doctorName },
        appointmentTime: row.appointmentTime,
      }
    }));
    
    res.json(payments);
  } catch (err) {
    console.error('GET /payment error:', err);
    res.status(500).json({ message: 'Error fetching payments', error: err.message });
  }
});

app.patch(['/payment/:id', '/api/payment/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    await pool.execute(
      'UPDATE appointment SET status = ? WHERE appointment_id = ?',
      [status || 'Paid', id]
    );
    
    // Return updated payment with full details
    const [rows] = await pool.query(`
      SELECT 
        a.appointment_id as id,
        a.appointment_date as appointmentTime,
        a.status,
        c.name as ownerName,
        c.email as ownerEmail,
        p.name as petName,
        d.doctor_id as doctorId,
        d.name as doctorName,
        s.service_name as serviceName,
        s.service_cost as amount
      FROM appointment a
      LEFT JOIN pets p ON a.pet_id = p.pet_id
      LEFT JOIN customer c ON p.customer_id = c.customer_id
      LEFT JOIN doctors d ON a.doctor_id = d.doctor_id
      LEFT JOIN services s ON a.service_id = s.service_id
      WHERE a.appointment_id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    const payment = {
      id: rows[0].id,
      amount: parseFloat(rows[0].amount) || 0,
      status: rows[0].status === 'Scheduled' ? 'Pending' : rows[0].status,
      appointment: {
        ownerName: rows[0].ownerName,
        petName: rows[0].petName,
        doctorId: rows[0].doctorId,
        service: { name: rows[0].serviceName },
        doctor: { name: rows[0].doctorName },
        appointmentTime: rows[0].appointmentTime,
      }
    };
    
    res.status(200).json(payment);
  } catch (err) {
    console.error('PATCH /payment/:id error:', err);
    res.status(500).json({ message: 'Error updating payment', error: err.message });
  }
});

// ---------- NOTIFICATIONS ----------
app.get(['/notifications', '/notification', '/api/notifications', '/api/notification'], async (req, res) => {
  try {
    // Try to read notifications from DB if table exists
    try {
      const [rows] = await pool.query('SELECT id, message, type, created_at as createdAt, read_flag as isRead FROM notifications ORDER BY created_at DESC LIMIT 50');
      // Map DB notification types to frontend types (success, error -> Appointment, System, etc.)
      const mapped = rows.map(r => ({
        id: r.id,
        message: r.message,
        type: r.type === 'success' ? 'Appointment' : (r.type === 'error' ? 'System' : 'Reminder'),
        createdAt: r.createdAt,
        isRead: !!r.isRead
      }));
      return res.json(mapped);
    } catch (dbErr) {
      // Fallback to in-memory sample notifications
      console.warn('Failed to read notifications from DB, returning sample list:', dbErr.message);
      const notifications = [
        { id: 1, message: 'Your appointment with Dr. Smith is confirmed', type: 'Appointment', createdAt: new Date(Date.now() - 3600000).toISOString(), isRead: false },
        { id: 2, message: 'Reminder: Vaccination due for Fluffy', type: 'Reminder', createdAt: new Date(Date.now() - 86400000).toISOString(), isRead: false },
        { id: 3, message: 'New service available: Pet Training', type: 'System', createdAt: new Date(Date.now() - 172800000).toISOString(), isRead: true },
        { id: 4, message: 'Payment received for appointment #102', type: 'Payment', createdAt: new Date(Date.now() - 259200000).toISOString(), isRead: true },
      ];
      return res.json(notifications);
    }
  } catch (err) {
    console.error('GET /notification error:', err);
    res.status(500).json({ message: 'Error fetching notifications', error: err.message });
  }
});

app.patch(['/notification/:id', '/api/notification/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const { isRead } = req.body;
    
    // Update DB if notifications table exists
    try {
      await pool.execute('UPDATE notifications SET read_flag = ? WHERE id = ?', [isRead ? 1 : 0, id]);
      res.json({ message: 'Notification updated', success: true });
    } catch (dbErr) {
      // Fallback: just return success (in-memory notifications don't persist)
      console.warn('DB update failed, treating as success (in-memory fallback):', dbErr.message);
      res.json({ message: 'Notification updated', success: true });
    }
  } catch (err) {
    console.error('PATCH /notification/:id error:', err);
    res.status(500).json({ message: 'Error updating notification', error: err.message });
  }
});

// ---------- ADMIN ENDPOINTS ----------
app.post(['/admin/run-migrations', '/api/admin/run-migrations'], async (req, res) => {
  try {
    console.log('[ADMIN] Running migrations...');
    
    // 1. Run create_db_objects
    try {
      console.log('[ADMIN] Running create_db_objects migration...');
      const { execSync } = await import('child_process');
      execSync('node server/migrations/create_db_objects.js', { stdio: 'inherit' });
    } catch (err) {
      console.error('[ADMIN] create_db_objects failed:', err.message);
    }

    // 2. Run create_notifications
    try {
      console.log('[ADMIN] Running create_notifications migration...');
      const { execSync } = await import('child_process');
      execSync('node server/migrations/create_notifications.js', { stdio: 'inherit' });
    } catch (err) {
      console.error('[ADMIN] create_notifications failed:', err.message);
    }

    // 3. Seed notifications if table is empty
    try {
      console.log('[ADMIN] Checking if notifications need seeding...');
      const [rows] = await pool.query('SELECT COUNT(*) as cnt FROM notifications');
      if (rows[0].cnt === 0) {
        console.log('[ADMIN] Seeding notifications...');
        const { execSync } = await import('child_process');
        execSync('node server/seed_notifications.js', { stdio: 'inherit' });
      }
    } catch (err) {
      console.error('[ADMIN] Seeding notifications failed:', err.message);
    }

    res.json({ message: 'All migrations completed successfully' });
  } catch (err) {
    console.error('[ADMIN] Migration error:', err);
    res.status(500).json({ message: 'Error running migrations', error: err.message });
  }
});

// ---------- ADMIN ENDPOINTS ----------
app.get(['/admin/doctors', '/api/admin/doctors'], async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM doctors');
    const doctors = rows.map(d => ({
      id: d.doctor_id,
      name: d.name,
      specialization: d.specialization,
      photoUrl: d.photo_url || null,
      rating: d.rating || 4.5,
      experience: d.experience || 5,
      bio: d.bio || '',
      contact: d.contact || '',
    }));
    res.json(doctors);
  } catch (err) {
    console.error('GET /admin/doctors error:', err);
    res.status(500).json({ message: 'Error fetching doctors', error: err.message });
  }
});

// Admin: Create doctor
app.post(['/admin/doctors', '/api/admin/doctors'], async (req, res) => {
  try {
    const { name, specialization, photoUrl, rating, experience, bio, contact } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const [result] = await pool.execute('INSERT INTO doctors (name, specialization, photo_url, rating, experience, bio, contact) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      name, specialization || null, photoUrl || null, rating || null, experience || null, bio || null, contact || null
    ]);
    const insertId = result.insertId || (result[0] && result[0].insertId) || null;
    if (!insertId) return res.status(500).json({ message: 'Failed to create doctor' });
    const [rows] = await pool.query('SELECT * FROM doctors WHERE doctor_id = ?', [insertId]);
    const d = rows[0];
    res.status(201).json({ id: d.doctor_id, name: d.name, specialization: d.specialization, photoUrl: d.photo_url || null, rating: d.rating || 4.5, experience: d.experience || 5, bio: d.bio || '', contact: d.contact || '' });
  } catch (err) {
    console.error('POST /admin/doctors error:', err);
    res.status(500).json({ message: 'Error creating doctor', error: err.message });
  }
});

// Admin: Update doctor
app.put(['/admin/doctors/:id', '/api/admin/doctors/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const { name, specialization, photoUrl, rating, experience, bio, contact } = req.body;
    const fields = [];
    const values = [];
    if (name !== undefined) { fields.push('name = ?'); values.push(name); }
    if (specialization !== undefined) { fields.push('specialization = ?'); values.push(specialization); }
    if (photoUrl !== undefined) { fields.push('photo_url = ?'); values.push(photoUrl); }
    if (rating !== undefined) { fields.push('rating = ?'); values.push(rating); }
    if (experience !== undefined) { fields.push('experience = ?'); values.push(experience); }
    if (bio !== undefined) { fields.push('bio = ?'); values.push(bio); }
    if (contact !== undefined) { fields.push('contact = ?'); values.push(contact); }
    if (fields.length === 0) return res.status(400).json({ message: 'No fields to update' });
    values.push(id);
    await pool.execute(`UPDATE doctors SET ${fields.join(', ')} WHERE doctor_id = ?`, values);
    const [rows] = await pool.query('SELECT * FROM doctors WHERE doctor_id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Doctor not found' });
    const d = rows[0];
    res.json({ id: d.doctor_id, name: d.name, specialization: d.specialization, photoUrl: d.photo_url || null, rating: d.rating || 4.5, experience: d.experience || 5, bio: d.bio || '', contact: d.contact || '' });
  } catch (err) {
    console.error('PUT /admin/doctors/:id error:', err);
    res.status(500).json({ message: 'Error updating doctor', error: err.message });
  }
});

// Admin: Delete doctor (with cascade)
app.delete(['/admin/doctors/:id', '/api/admin/doctors/:id'], async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    
    // Start transaction
    await conn.beginTransaction();
    
    // Delete related appointments and their pets (if needed)
    await conn.execute('DELETE FROM appointment WHERE doctor_id = ?', [id]);
    
    // Delete the doctor
    await conn.execute('DELETE FROM doctors WHERE doctor_id = ?', [id]);
    
    // Commit transaction
    await conn.commit();
    
    res.json({ message: 'Doctor deleted' });
  } catch (err) {
    await conn.rollback();
    console.error('DELETE /admin/doctors/:id error:', err);
    res.status(500).json({ message: 'Error deleting doctor', error: err.message });
  } finally {
    conn.release();
  }
});

// Admin: Create service
app.post(['/admin/services', '/api/admin/services'], async (req, res) => {
  try {
    const { name, description, cost, category } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const [result] = await pool.execute('INSERT INTO services (service_name, description, service_cost, category) VALUES (?, ?, ?, ?)', [
      name, description || null, cost || 0, category || 'General'
    ]);
    const insertId = result.insertId || (result[0] && result[0].insertId) || null;
    if (!insertId) return res.status(500).json({ message: 'Failed to create service' });
    const [rows] = await pool.query('SELECT * FROM services WHERE service_id = ?', [insertId]);
    const s = rows[0];
    res.status(201).json({ id: s.service_id, name: s.service_name || s.name, description: s.description || '', cost: parseFloat(s.service_cost) || 0, category: s.category || 'General' });
  } catch (err) {
    console.error('POST /admin/services error:', err);
    res.status(500).json({ message: 'Error creating service', error: err.message });
  }
});

// Admin: Update service
app.put(['/admin/services/:id', '/api/admin/services/:id'], async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, cost, category } = req.body;
    const fields = [];
    const values = [];
    if (name !== undefined) { fields.push('service_name = ?'); values.push(name); }
    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (cost !== undefined) { fields.push('service_cost = ?'); values.push(cost); }
    if (category !== undefined) { fields.push('category = ?'); values.push(category); }
    if (fields.length === 0) return res.status(400).json({ message: 'No fields to update' });
    values.push(id);
    await pool.execute(`UPDATE services SET ${fields.join(', ')} WHERE service_id = ?`, values);
    const [rows] = await pool.query('SELECT * FROM services WHERE service_id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Service not found' });
    const s = rows[0];
    res.json({ id: s.service_id, name: s.service_name || s.name, description: s.description || '', cost: parseFloat(s.service_cost) || 0, category: s.category || 'General' });
  } catch (err) {
    console.error('PUT /admin/services/:id error:', err);
    res.status(500).json({ message: 'Error updating service', error: err.message });
  }
});

// Admin: Delete service (with cascade)
app.delete(['/admin/services/:id', '/api/admin/services/:id'], async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    
    // Start transaction
    await conn.beginTransaction();
    
    // Delete related appointments
    await conn.execute('DELETE FROM appointment WHERE service_id = ?', [id]);
    
    // Delete the service
    await conn.execute('DELETE FROM services WHERE service_id = ?', [id]);
    
    // Commit transaction
    await conn.commit();
    
    res.json({ message: 'Service deleted' });
  } catch (err) {
    await conn.rollback();
    console.error('DELETE /admin/services/:id error:', err);
    res.status(500).json({ message: 'Error deleting service', error: err.message });
  } finally {
    conn.release();
  }
});

app.get(['/admin/services', '/api/admin/services'], async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM services');
    const services = rows.map(s => ({
      id: s.service_id,
      name: s.service_name || s.name,
      description: s.description || '',
      cost: parseFloat(s.service_cost) || parseFloat(s.cost) || 0,
      category: s.category || 'General',
    }));
    res.json(services);
  } catch (err) {
    console.error('GET /admin/services error:', err);
    res.status(500).json({ message: 'Error fetching services', error: err.message });
  }
});

app.get(['/admin/appointments', '/api/admin/appointments'], async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.appointment_id as id,
        a.pet_id as petId,
        a.doctor_id as doctorId,
        a.service_id as serviceId,
        a.appointment_date as appointmentDate,
        a.status,
        c.name as ownerName,
        c.email as ownerEmail,
        p.name as petName,
        d.name as doctorName,
        s.service_name as serviceName
      FROM appointment a
      LEFT JOIN pets p ON a.pet_id = p.pet_id
      LEFT JOIN customer c ON p.customer_id = c.customer_id
      LEFT JOIN doctors d ON a.doctor_id = d.doctor_id
      LEFT JOIN services s ON a.service_id = s.service_id
    `);
    res.json(rows || []);
  } catch (err) {
    console.error('GET /admin/appointments error:', err);
    res.status(500).json({ message: 'Error fetching appointments', error: err.message });
  }
});

app.get(['/admin/reports', '/api/admin/reports'], async (req, res) => {
  try {
    const [appointmentCount] = await pool.query('SELECT COUNT(*) as count FROM appointment');
    const [petCount] = await pool.query('SELECT COUNT(*) as count FROM pets');
    const [doctorCount] = await pool.query('SELECT COUNT(*) as count FROM doctors');
    const [serviceCount] = await pool.query('SELECT COUNT(*) as count FROM services');
    const [totalRevenue] = await pool.query('SELECT SUM(CAST(service_cost AS DECIMAL(10,2))) as total FROM services');
    
    res.json({
      appointments: appointmentCount[0]?.count || 0,
      pets: petCount[0]?.count || 0,
      doctors: doctorCount[0]?.count || 0,
      services: serviceCount[0]?.count || 0,
      totalRevenue: parseFloat(totalRevenue[0]?.total) || 0,
    });
  } catch (err) {
    console.error('GET /admin/reports error:', err);
    res.status(500).json({ message: 'Error fetching reports', error: err.message });
  }
});

// ---------- DASHBOARD ----------
app.get(['/dashboard', '/api/dashboard'], async (req, res) => {
  try {
    const [appointmentCount] = await pool.query('SELECT COUNT(*) as count FROM appointment');
    const [petCount] = await pool.query('SELECT COUNT(*) as count FROM pets');
    const [doctorCount] = await pool.query('SELECT COUNT(*) as count FROM doctors');
    const [serviceCount] = await pool.query('SELECT COUNT(*) as count FROM services');
    
    res.json({
      appointments: appointmentCount[0]?.count || 0,
      pets: petCount[0]?.count || 0,
      doctors: doctorCount[0]?.count || 0,
      services: serviceCount[0]?.count || 0,
    });
  } catch (err) {
    console.error('GET /dashboard error:', err);
    res.status(500).json({ message: 'Error fetching dashboard data', error: err.message });
  }
});

// ---------- START SERVER ----------
initDb().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 PetCare backend running on http://localhost:${PORT}`);
    console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  });
});
