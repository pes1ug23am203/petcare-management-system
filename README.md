# Leave Management System

A full-stack leave management application with a Java HTTP backend and a React frontend.

## Project Structure

- `backend/` - Java HTTP server, leave policy, employee, approval, and payroll integration code
- `frontend/` - React user interface
- `INTERVIEW_PREP.md` - Interview preparation notes
- `ROLE_2_INTERVIEW_PREP.pdf` - Interview preparation reference

## Prerequisites

- Java 17 or newer
- Maven
- Node.js and npm

## Run the Backend

```powershell
cd backend
mvn compile
mvn exec:java -Dexec.mainClass=MainApp
```

The backend starts on the first available port from `8080` through `8090`.

## Run the Frontend

```powershell
cd frontend
npm install
npm start
```

Open `http://localhost:3000`.

## Demo Accounts

| Role | Employee ID | Password |
| --- | --- | --- |
| Employee | EMP001 | pass123 |
| Manager | EMP006 | mgr123 |
| HR | EMP003 | hr123 |
