# 🚛 TransitOps – Smart Transport Operations Platform

<div align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![sql](https://img.shields.io/badge/sql-Database-47A248?style=for-the-badge&logo=sql)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge&logo=jsonwebtokens)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-38BDF8?style=for-the-badge&logo=tailwindcss)

### 🚚 Smart Fleet & Transport Management Platform

Manage vehicles, drivers, trips, maintenance, fuel, expenses, and analytics from one centralized dashboard.

</div>

---

# 📖 Overview

TransitOps is a modern Transport Operations Management System developed to digitize fleet operations for logistics companies.

The platform replaces manual spreadsheets and logbooks with a centralized system that manages:

- Vehicle Registry
- Driver Management
- Trip Dispatch
- Maintenance
- Fuel Tracking
- Expense Management
- Reports & Analytics
- Role-Based Access Control (RBAC)

---

# ✨ Features

## 🔐 Authentication

- Secure Login
- JWT Authentication
- Password Encryption
- Protected Routes
- Role-Based Access Control (RBAC)

---

## 🚛 Vehicle Management

- Add Vehicle
- Update Vehicle
- Delete Vehicle
- Vehicle Status Tracking
- Vehicle Capacity
- Odometer Tracking
- Acquisition Cost

### Vehicle Status

- Available
- On Trip
- In Shop
- Retired

---

## 👨‍✈️ Driver Management

- Add Driver
- Update Driver
- Delete Driver
- Safety Score
- License Expiry Tracking
- Driver Availability

### Driver Status

- Available
- On Trip
- Off Duty
- Suspended

---

## 📦 Trip Management

Create transport trips by selecting:

- Source
- Destination
- Vehicle
- Driver
- Cargo Weight
- Planned Distance

### Trip Lifecycle

```
Draft
   │
   ▼
Dispatched
   │
   ▼
Completed
```

or

```
Draft
   │
   ▼
Cancelled
```

---

## 🔧 Maintenance

- Create Maintenance Logs
- Close Maintenance
- Service History
- Vehicle Status Automation

---

## ⛽ Fuel & Expense Management

### Fuel Logs

- Fuel Quantity
- Fuel Cost
- Fuel Date

### Expenses

- Toll
- Maintenance
- Miscellaneous

Automatic Operational Cost Calculation

```
Operational Cost

=

Fuel Cost

+

Maintenance Cost
```

---

## 📊 Dashboard

View real-time KPIs

- Active Vehicles
- Available Vehicles
- Vehicles in Maintenance
- Active Trips
- Pending Trips
- Drivers On Duty
- Fleet Utilization

---

## 📈 Reports & Analytics

Generate analytics for

- Fuel Efficiency
- Fleet Utilization
- Operational Cost
- Vehicle ROI

Formula

```
ROI

=

Revenue - (Fuel + Maintenance)

--------------------------------

Acquisition Cost
```

Supports

- CSV Export
- PDF Export (Optional)

---

# ✅ Business Rules

### Vehicle

- Registration Number must be unique.
- Retired vehicles cannot be dispatched.
- Vehicles under maintenance cannot be dispatched.

### Driver

- Driver license must be valid.
- Suspended drivers cannot be assigned.

### Trip

- Cargo weight cannot exceed vehicle capacity.
- Driver already on a trip cannot be assigned.
- Vehicle already on a trip cannot be assigned.

### Automatic Status Updates

Dispatch Trip

```
Vehicle → On Trip

Driver → On Trip
```

Complete Trip

```
Vehicle → Available

Driver → Available
```

Cancel Trip

```
Vehicle → Available

Driver → Available
```

Maintenance

```
Vehicle → In Shop
```

Close Maintenance

```
Vehicle → Available
```

---

# 🗄️ Database Schema

```
Users
│
├── Roles
│
├── Vehicles
│
├── Drivers
│
├── Trips
│
├── Maintenance Logs
│
├── Fuel Logs
│
└── Expenses
```

---

# 🏗️ Project Structure

```
TransitOps
│
├── client
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── layouts
│   │   ├── hooks
│   │   ├── services
│   │   ├── utils
│   │   └── assets
│
├── server
│   ├── controllers
│   ├── routes
│   ├── middleware
│   ├── models
│   ├── services
│   ├── config
│   └── utils
│
└── README.md
```

---

# ⚙️ Tech Stack

## Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts

## Backend

- Node.js
- Express.js
- JWT
- Bcrypt

## Database

- sql
- Mongoose

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/TransitOps.git

cd TransitOps
```

---

## Install Frontend

```bash
cd client

npm install

npm run dev
```

---

## Install Backend

```bash
cd server

npm install

npm run dev
```

---

## Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5000

MONGO_URI=your_sql_connection

JWT_SECRET=your_secret_key
```

---

# 📸 Screenshots

> Add your application screenshots here.

### Dashboard

```
/screenshots/dashboard.png
```

### Vehicle Management

```
/screenshots/vehicles.png
```

### Driver Management

```
/screenshots/drivers.png
```

### Trip Management

```
/screenshots/trips.png
```

### Reports

```
/screenshots/reports.png
```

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

| Name | Responsibility |
|------|----------------|
| Member 1 | Authentication & Dashboard |
| Member 2 | Vehicle & Driver Management |
| Member 3 | Trip & Maintenance |
| Member 4 | Fuel, Expenses & Reports |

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