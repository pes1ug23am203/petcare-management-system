# PetCare Management System

A full-stack veterinary clinic management application with React frontend and Node.js/Express backend, integrated with MySQL database.

## Features

✅ **Appointment Management**
- Book appointments with doctors
- Cancel and reschedule appointments
- Real-time availability slots
- Automatic slot booking/unbooking via database triggers

✅ **Doctor & Service Management**
- View doctors and their specializations
- Browse available services with pricing
- Doctor availability calendar

✅ **Pet Management**
- Create and manage pet profiles
- Track vaccination status
- Medical history logging (auto-triggered on appointment completion)

✅ **Notifications**
- Real-time appointment notifications
- Database-backed notification persistence
- Mark notifications as read

✅ **Payments**
- Track appointment costs
- Payment status updates
- Service-based pricing

✅ **Database Features**
- Stored procedure: `create_appointment` (atomic appointment creation)
- Trigger: `unbook_slot_on_cancel` (auto-unbook slots when appointments are cancelled)
- Trigger: `log_appointment_completion` (auto-log medical history when appointments complete)
- Trigger: `notify_on_appointment_insert` & `notify_on_appointment_update` (auto-create notifications)
- Function: `get_service_cost(service_id)` (retrieve service pricing)

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express, mysql2/promise
- **Database**: MySQL
- **Package Manager**: npm

## Prerequisites

- Node.js (v18+)
- npm
- MySQL Server (v5.7+)

## Installation

### 1. Clone the Repository

```bash
git clone <repo-url>
cd petcare
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the `server/` directory with the following:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=petcare
DB_PORT=3306
PORT=4000
VITE_API_BASE=http://localhost:4000
```

### 4. Create and Populate the Database

```bash
# Create database schema
mysql -u root -p < path/to/schema.sql

# OR create the database manually in MySQL:
CREATE DATABASE petcare;
```

Then seed the database with sample data (optional but recommended):

```bash
npm run seed
```

### 5. Run Database Migrations

```bash
# Run all migrations (creates stored procedures, triggers, functions, tables)
npm run migrate
```

Alternatively, run individual migrations:

```bash
# Create stored procedure, triggers, and function
node server/migrations/create_db_objects.js

# Create notifications table and triggers
node server/migrations/create_notifications.js

# Seed sample notifications
node server/seed_notifications.js
```

Or use the admin API endpoint:

```bash
curl -X POST http://localhost:4000/admin/run-migrations
```

## Running the Application

### Development Mode (Frontend + Backend)

```bash
npm run dev:all
```

This runs both Vite dev server (port 3001) and Express backend (port 4000) concurrently.

### Backend Only

```bash
npm run dev:server
```

Server runs on `http://localhost:4000`

### Frontend Only

```bash
npm run dev
```

Frontend runs on `http://localhost:3001` (connects to backend at `http://localhost:4000`)

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
petcare/
├── components/           # React components
│   ├── AppointmentCard.tsx
│   ├── DoctorCard.tsx
│   ├── Notification.tsx
│   └── ...
├── pages/               # React pages
│   ├── AppointmentsPage.tsx
│   ├── DoctorsPage.tsx
│   ├── NotificationsPage.tsx
│   ├── PaymentPage.tsx
│   └── ...
├── hooks/               # Custom React hooks
│   ├── useNotifications.tsx
│   ├── useTheme.tsx
│   └── useBackToTop.ts
├── services/            # API client
│   └── api.ts
├── server/              # Express backend
│   ├── index.js         # Main server file
│   ├── migrations/      # Database migrations
│   │   ├── create_db_objects.js
│   │   ├── create_notifications.js
│   │   └── addTrigger.js
│   ├── seed_notifications.js
│   ├── check_booked.js
│   └── e2e_test.js      # Integration test
├── types.ts             # TypeScript type definitions
├── App.tsx              # Main App component
├── index.tsx            # Entry point
└── vite.config.ts       # Vite configuration
```

## API Endpoints

### Appointments

- `GET /appointments` - Get all appointments
- `POST /appointments` - Create a new appointment
- `PATCH /appointments/:id` - Update appointment status or reschedule

### Doctors

- `GET /doctors` - Get all doctors
- `GET /doctors/:doctorId/availability` - Get availability slots for a doctor

### Services

- `GET /services` - Get all services

### Pets

- `GET /pets` - Get all pets

### Notifications

- `GET /notifications` - Get all notifications
- `PATCH /notification/:id` - Mark notification as read

### Payments

- `GET /payment` - Get all payments
- `PATCH /payment/:id` - Update payment status

### Admin

- `POST /admin/run-migrations` - Run all database migrations

## Database Schema Overview

### Key Tables

- **customer**: User/pet owner information
- **doctors**: Veterinary doctors
- **pets**: Pet information
- **services**: Available services (checkup, vaccination, etc.)
- **doctor_availability**: Doctor availability slots
- **appointment**: Appointment records
- **notifications**: Notification records
- **pet_medical_history**: Medical history for pets

## Testing

### Run E2E Integration Test

```bash
node server/e2e_test.js
```

This test verifies:
1. ✅ Slot availability status
2. ✅ Appointment creation
3. ✅ Slot marking as booked
4. ✅ Notification creation on appointment
5. ✅ Appointment cancellation
6. ✅ Slot unmarking after cancellation
7. ✅ Notification creation on cancellation

## Common Tasks

### Add a New Doctor

```bash
mysql -u root -p petcare
INSERT INTO doctors (name, specialization, bio, contact) 
VALUES ('Dr. Smith', 'General Practice', 'Experienced vet', '555-1234');
```

### Add a Service

```bash
INSERT INTO services (service_name, description, service_cost, category)
VALUES ('Pet Grooming', 'Full body grooming', 50.00, 'Grooming');
```

### Run Seeder Scripts

```bash
# Seed doctor availability
node server/seedAvailability.js

# Seed sample pets
node server/seedPets.js

# Seed notifications
node server/seed_notifications.js
```

## Troubleshooting

### Database Connection Error

- Verify MySQL is running: `mysql -u root -p`
- Check `.env` file with correct DB credentials
- Ensure database `petcare` exists

### Port Already in Use

- Backend (4000): `lsof -i :4000 | kill -9 <PID>`
- Frontend (3001): `lsof -i :3001 | kill -9 <PID>`

### Migrations Failed

- Check MySQL server is running
- Verify user has privileges: `GRANT ALL ON petcare.* TO 'root'@'localhost';`
- Run migrations individually and check error messages

### Appointment Booking Fails

- Ensure `doctor_availability` table has slots
- Run `node server/seedAvailability.js` to populate slots
- Check notification table exists: `SHOW TABLES LIKE 'notifications';`

## Development Notes

### Adding a New Feature

1. Create API endpoint in `server/index.js`
2. Add type definition in `types.ts`
3. Create API client function in `services/api.ts`
4. Build React component in `components/` or `pages/`
5. Wire up component in App.tsx
6. Test with E2E scripts

### Database Procedure/Trigger Development

1. Write SQL in `server/migrations/` script
2. Test in MySQL directly
3. Add to appropriate migration file
4. Run migration: `node server/migrations/yourfile.js`
5. Verify with `SHOW PROCEDURES;` or `SHOW TRIGGERS;`

## Performance Optimization

- Indexes on `doctor_id`, `pet_id`, `customer_id` in appointment table
- Indexes on `availability_id` in doctor_availability table
- Pagination on appointments list (5 items per page)
- Real-time slot availability checks (returns all slots with booked flag)

## Security Considerations

- Input validation on all API endpoints
- SQL parameterized queries (prepared statements)
- CORS configured for localhost
- No sensitive data in frontend (passwords, auth tokens stored server-side)

## Future Enhancements

- [ ] User authentication and authorization
- [ ] Email/SMS appointment reminders
- [ ] Online payment gateway integration
- [ ] Appointment analytics and reporting
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Video consultation support
- [ ] Prescription management

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Create a Pull Request

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [Create an issue]
- Email: support@petcare.local

## Authors

- **Project Lead**: PetCare Dev Team
- **Contributors**: See CONTRIBUTORS.md

---

**Last Updated**: November 12, 2025
**Version**: 1.0.0
