# TransitOps

Smart Transport Operations Platform for fleet, driver, trip, maintenance, fuel, expense, and analytics workflows.

This repository is a two-app workspace:

- Backend: Node.js + Express + PostgreSQL
- Frontend: React + Vite + Tailwind CSS
Deployed URL --
## 🚀 Live Demo
You can view and interact with the deployed project here:  
👉 <a href="https://transitops-psi-ashen.vercel.app" target="_blank" rel="noopener noreferrer">**Live Application Link**</a>

## What TransitOps Covers

- Authentication with JWT and role-based access control
- Vehicle registry and status lifecycle
- Driver management with license and safety checks
- Trip lifecycle management with dispatch and completion rules
- Maintenance workflows with vehicle status automation
- Fuel and expense tracking
- Dashboard and analytics endpoints for operational visibility

## Roles

- fleet_manager
- driver
- safety_officer
- financial_analyst

## Trip Lifecycle

Draft -> Dispatched -> Completed

or

Draft -> Cancelled

Important rule: only Dispatched trips can be completed.

## Repository Structure

TransitOps/
Backend/
database/
schema.sql
seed.sql
run-sql.js
src/
app.js
server.js
controllers/
services/
repositories/
routes/
Frontend/
src/
pages/
components/
services/
context/

## Tech Stack

Backend

- Node.js 18+
- Express
- PostgreSQL (pg)
- JWT (jsonwebtoken)
- bcryptjs
- Zod validation

Frontend

- React 19
- Vite
- Tailwind CSS v4
- Radix UI primitives
- Recharts

## Prerequisites

- Node.js 18 or newer
- npm 9+
- PostgreSQL 13+

## Environment Setup

Create Backend/.env with values for your database and JWT.

Example:

PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=transitops
DB_SSL=false
DB_MAX_CONNECTIONS=20

JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d

Alternative:

- You can use DATABASE_URL instead of DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME.

## Install Dependencies

From project root:

1. cd Backend
2. npm install
3. cd ../Frontend
4. npm install

## Database Commands

Run from Backend folder.

Initialize schema (drops and recreates all tables):

npm run schema

Seed data:

npm run seed

Full reset + seed:

npm run schema
npm run seed

Direct SQL runner usage:

node database/run-sql.js database/schema.sql
node database/run-sql.js database/seed.sql

## Run the Apps

Start backend (port 5000 by default):

cd Backend
npm run dev

Start frontend (Vite dev server):

cd Frontend
npm run dev

Frontend is configured to proxy /api to http://127.0.0.1:5000.

## Health Check

Backend health endpoint:

GET /api/health

## Authentication Endpoints

- POST /api/auth/register
- POST /api/auth/login
- POST /api/login
- GET /api/auth/me

Most API routes require Authorization: Bearer <token>.

## Primary API Areas

- /api/vehicles
- /api/drivers
- /api/trips
- /api/maintenance
- /api/fuel and /api/fuel-logs
- /api/expenses
- /api/dashboard and /api/dashboard-stats
- /api/analytics and /api/reports

## Seeded Users

Default password for seeded users in seed.sql:

password123

Sample seeded emails:

- lohith@transitops.com
- akhil@transitops.com
- sarah@transitops.com
- anna@transitops.com
- girish@transitops.com

## Backend Scripts

Defined in Backend/package.json:

- npm run start: start server with node
- npm run dev: start server with nodemon
- npm run test: run Jest tests
- npm run schema: execute database/schema.sql
- npm run seed: execute database/seed.sql

## Frontend Scripts

Defined in Frontend/package.json:

- npm run dev
- npm run build
- npm run preview
- npm run lint

## Common Issues and Fixes

1. npm run dev fails in Backend

- Verify Backend/.env exists and DB credentials are correct.
- Confirm PostgreSQL is reachable.
- Run npm run schema then npm run seed.

2. Seed fails with column does not exist

- Ensure schema is up-to-date first: npm run schema
- Then rerun seed: npm run seed

3. 400 Cannot complete trip. Status must be Dispatched

- This is expected business logic.
- A Cancelled or Draft trip cannot be completed.

4. Frontend cannot reach API

- Confirm backend is running on port 5000.
- Confirm Frontend/vite.config.js proxy target remains http://127.0.0.1:5000.

## Testing

Run backend tests:

cd Backend
npm test

## Notes

- Database schema is managed by SQL files under Backend/database.
- run-sql.js executes a full SQL file in one go.
- seed.sql is idempotent for many records through ON CONFLICT clauses.

## License

For hackathon and educational usage. Add your preferred license if publishing this project.

---

# 🎯 Future Enhancements

- Email Reminders for License Expiry
- Vehicle Document Upload
- GPS Tracking
- Live Vehicle Location
- Route Optimization
- AI-based Fuel Consumption Prediction
- Predictive Maintenance
- Dark Mode
- Mobile Responsive PWA

---

# 👥 Team

| Name     | Responsibility              |
| -------- | --------------------------- |
| Member 1 | Authentication & Dashboard  |
| Member 2 | Vehicle & Driver Management |
| Member 3 | Trip & Maintenance          |
| Member 4 | Fuel, Expenses & Reports    |

---

# 📌 Hackathon Deliverables

- ✅ Authentication
- ✅ RBAC
- ✅ Vehicle CRUD
- ✅ Driver CRUD
- ✅ Trip Management
- ✅ Maintenance Workflow
- ✅ Fuel Tracking
- ✅ Expense Management
- ✅ Dashboard
- ✅ Reports
- ✅ Responsive UI

---

# 📄 License

This project was developed for the **Odoo Hackathon 2026**.

---

<div align="center">

### ⭐ If you like this project, give it a star!

**Built with ❤️ by Team TransitOps**

</div>
