# Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Database
Create `server/.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=petcare
DB_PORT=3306
PORT=4000
```

### 3. Create Database
```bash
# Create the database in MySQL
mysql -u root -p -e "CREATE DATABASE petcare;"

# Import the schema
mysql -u root -p petcare < schema.sql

# OR create tables manually (see database setup below)
```

### 4. Run Migrations
```bash
npm run migrate
# OR manually:
node server/migrations/create_db_objects.js
node server/migrations/create_notifications.js
node server/seed_notifications.js
```

### 5. Start Development
```bash
npm run dev:all
```

- Frontend: http://localhost:3001
- Backend API: http://localhost:4000

## Database Setup (Manual)

If you need to set up tables manually:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS petcare;
USE petcare;

-- Customer table
CREATE TABLE IF NOT EXISTS customer (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Doctors table
CREATE TABLE IF NOT EXISTS doctors (
  doctor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  specialization VARCHAR(100),
  photo_url VARCHAR(255),
  rating DECIMAL(3,2),
  experience INT,
  bio TEXT,
  contact VARCHAR(20)
);

-- Services table
CREATE TABLE IF NOT EXISTS services (
  service_id INT AUTO_INCREMENT PRIMARY KEY,
  service_name VARCHAR(100) NOT NULL,
  description TEXT,
  service_cost DECIMAL(10,2),
  category VARCHAR(50)
);

-- Pets table
CREATE TABLE IF NOT EXISTS pets (
  pet_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50),
  breed VARCHAR(100),
  age INT,
  gender VARCHAR(20),
  image_url VARCHAR(255),
  vaccination_status VARCHAR(50),
  last_visit DATETIME,
  FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
);

-- Doctor availability table
CREATE TABLE IF NOT EXISTS doctor_availability (
  availability_id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  available_date DATE,
  start_time TIME,
  end_time TIME,
  is_booked TINYINT(1) DEFAULT 0,
  FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id),
  INDEX (doctor_id, available_date)
);

-- Appointment table
CREATE TABLE IF NOT EXISTS appointment (
  appointment_id INT AUTO_INCREMENT PRIMARY KEY,
  pet_id INT,
  doctor_id INT,
  service_id INT,
  appointment_date DATETIME,
  status VARCHAR(50) DEFAULT 'Scheduled',
  notes TEXT,
  FOREIGN KEY (pet_id) REFERENCES pets(pet_id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id),
  FOREIGN KEY (service_id) REFERENCES services(service_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  read_flag TINYINT(1) DEFAULT 0
);

-- Pet medical history table
CREATE TABLE IF NOT EXISTS pet_medical_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pet_id INT NOT NULL,
  `date` DATE,
  note TEXT,
  INDEX (pet_id),
  FOREIGN KEY (pet_id) REFERENCES pets(pet_id)
);
```

## Run Migrations via API

```bash
# Run all migrations
curl -X POST http://localhost:4000/admin/run-migrations

# Response:
# {"message":"All migrations completed successfully"}
```

## Test the System

### Run Integration Tests
```bash
node server/e2e_test.js
```

Expected output:
```
✅ All tests passed!
```

### Manual Testing

1. **Book an Appointment**
   - Navigate to http://localhost:3001/appointments
   - Fill in owner and pet details
   - Select a doctor and time slot
   - Click "Book Appointment"

2. **View Appointments**
   - Your booked appointment appears in the list below

3. **Check Notifications**
   - Navigate to http://localhost:3001/notifications
   - See "New appointment scheduled" notification

4. **Cancel Appointment**
   - In the appointments list, click "Cancel"
   - Appointment status changes to "Cancelled"
   - Notification appears: "Appointment was cancelled"

## Useful Commands

```bash
# Start full development environment
npm run dev:all

# Backend only
npm run dev:server

# Frontend only  
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run E2E tests
node server/e2e_test.js

# Check database tables
mysql -u root -p petcare -e "SHOW TABLES;"

# Check stored procedures
mysql -u root -p petcare -e "SHOW PROCEDURES;"

# Check triggers
mysql -u root -p petcare -e "SHOW TRIGGERS;"

# View sample notifications
node -e "import('mysql2/promise').then(m => m.createPool({host:'localhost',user:'root',password:'yourpass',database:'petcare'}).then(p => p.query('SELECT * FROM notifications LIMIT 5').then(([rows]) => {console.table(rows); process.exit(0)})))"
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `Error: connect ECONNREFUSED` | MySQL server not running. Start MySQL: `sudo systemctl start mysql` |
| `Error: Unknown database 'petcare'` | Create database: `mysql -u root -p -e "CREATE DATABASE petcare;"` |
| `EADDRINUSE :::4000` | Port 4000 in use. Kill process: `lsof -i :4000 \| grep -v PID \| awk '{print $2}' \| xargs kill -9` |
| `ER_PARSE_ERROR` | Check migrations ran successfully. Rerun: `npm run migrate` |
| Appointments not saving | Check notifications table exists: `mysql -u root -p petcare -e "SHOW TABLES LIKE 'notifications';"` |

## Next Steps

- ✅ System is running!
- Explore the UI at http://localhost:3001
- Try booking an appointment
- Check the Notifications page
- Run `node server/e2e_test.js` to verify everything works
- Read `README_FULL.md` for comprehensive documentation

## Support

If you encounter issues:
1. Check `.env` file has correct DB credentials
2. Verify MySQL server is running and database exists
3. Run migrations: `npm run migrate`
4. Check logs in server terminal for errors
5. Review `README_FULL.md` troubleshooting section
