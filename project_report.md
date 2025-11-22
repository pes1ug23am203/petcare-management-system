# Project Report: PetCare Clinic Management System

## Team
- Team Name / Members: [Member 1 Name] - [ID], [Member 2 Name] - [ID]
- Course: DATABASE MANAGEMENT SYSTEM UE23CS351A
- Assignment: Experiential Learning: Level 2 (Orange problem)

## 1. Title of the problem statement
PetCare Clinic Management System

## 2. Short abstract
This web application manages pet clinic operations including appointment booking, doctor availability, services management, and basic patient medical history. The app integrates a MySQL relational database and provides CRUD operations for core entities, stored procedures and triggers for atomic workflows (appointment creation, slot booking/unbooking), and a frontend built with React to demonstrate end-to-end functionality.

## 3. User Requirement Specification (URS)

Purpose of the project
- To provide a deployable web-based system for booking and managing pet clinic appointments and services, enabling clinic staff to manage doctors' schedules and service catalog, and allowing pet owners to book appointments online.

Scope of the project
- Implement a relational database schema that stores customers, pets, doctors, services, appointments, doctor availability, notifications, and medical history.
- Provide web UI for booking appointments, managing services, and admin dashboard for clinic staff.
- Implement triggers and stored procedures to maintain data integrity for bookings and status changes.
- Provide export and reporting features for payments and doctor earnings.

Detailed description
- The system allows customers to register or be auto-created during appointment booking. Pets are associated with customers. Clinic staff manage doctors and services. Doctor availability is modeled as date/time slots. When an appointment is created with a selected slot, the slot is marked booked. Cancelling an appointment unbooks the corresponding slot. Completing an appointment logs the visit into pet medical history.

## 4. List of Softwares / Tools / Programming languages used
- Node.js (v20+), Express
- MySQL / MariaDB
- React + TypeScript (Vite)
- Tailwind CSS
- jsPDF (for exports)
- Git and GitHub
- Any code editor (VS Code)

## 5. ER Diagram (description)
- Entities: Customer, Pet, Doctor, Service, DoctorAvailability, Appointment, Notifications, PetMedicalHistory
- Relationships:
  - Customer 1..* Pet (one customer can own many pets)
  - Doctor 1..* DoctorAvailability (doctor has many availability slots)
  - Pet 1..* Appointment (pet can have many appointments)
  - Doctor 1..* Appointment (doctor handles many appointments)
  - Service 1..* Appointment (appointment is for a service)
  - Appointment 1..* Notifications (triggers create notifications)
  - Appointment 1..* PetMedicalHistory (completed appointment creates a history entry)

(For the diagram, use an ER drawing tool and map the tables and PK/FK links as described in the relational schema section.)

## 6. Relational Schema (high level)
- `customer` (customer_id PK, name, email UNIQUE, phone)
- `pets` (pet_id PK, customer_id FK -> customer.customer_id, name, type, breed, age, gender)
- `doctor` (doctor_id PK, name, specialization, phone, email)
- `services` (service_id PK, name, description, cost)
- `doctor_availability` (availability_id PK, doctor_id FK -> doctor.doctor_id, available_date DATE, start_time TIME, end_time TIME, is_booked TINYINT)
- `appointment` (appointment_id PK, pet_id FK, doctor_id FK, service_id FK, appointment_date DATETIME, status ENUM('Scheduled','Completed','Cancelled'), created_at)
- `pet_medical_history` (history_id PK, pet_id FK, date DATE, note TEXT)
- `notifications` (id PK, message, type, created_at, read_flag)

## 7. DDL Commands
- DDL SQL is provided in `petcare_sql_examples.sql` (see file for full CREATE TABLE statements and indexes).

## 8. CRUD operation Screenshots
- Capture frontend pages showing Create, Read, Update, Delete for: Services, Appointments (Admin), Doctor Availability (Admin), Pets (via appointment flow). Include screenshots in the report folder.

## 9. List of functionalities/features and screenshots
- Appointment booking (customer + pet auto-create)
- Doctor availability viewing and slot selection
- Admin dashboard: manage services, view appointments, broadcast
- Notifications table populated by triggers
- Export payments and doctor earnings

## 10. Triggers, Procedures/Functions, Nested query, Join, Aggregate queries
- See `petcare_sql_examples.sql` for the implemented triggers, stored procedure `create_appointment`, function `get_service_cost`, and sample queries.

## 11. Code snippets for invoking the Procedures/Functions/Trigger
- Example Node.js snippet for calling a stored procedure is included in the SQL/examples file and in the report appendix.

## 12. SQL queries used in the project
- All relevant SQL statements and examples are in the file `petcare_sql_examples.sql` (DDL, DML, triggers, procedures, functions, nested queries, joins, aggregates).

## 13. GitHub repo link
- Provide your repository link here after you push (e.g., `https://github.com/your-username/petcare-clinic`).

---

### How to use the provided files
- `petcare_sql_examples.sql` contains the schema and example queries. Run it against a MySQL database to create schema and example objects.
- `project_report.md` is this report; add screenshots into the project folder and reference them in the markdown.

If you want, I can also:
- generate the ER diagram as an exported PNG (I can produce a DOT file or mermaid diagram you can render),
- prepare a zip with the SQL file and the report,
- create a GitHub repo and commit these files (I can push if you provide credentials or do it locally and show commands).

