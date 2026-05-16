# 🩸 BloodBank Pro — Smart Blood Management System

<div align="center">

![BloodBank Pro](https://img.shields.io/badge/BloodBank-Pro-dc2626?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyLjYxOGMtMy4yMDUgNC4xMzctNiA2Ljc3LTYgOS43MTNDNiAxNS43MSA4LjY4NiAxOCAxMiAxOHM2LTIuMjkgNi01LjY2OWMwLTIuOTQzLTIuNzk1LTUuNTc2LTYtOS43MTN6Ii8+PC9zdmc+)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-LTS-339933?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.2-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)

**A production-ready full-stack web application for digitizing blood bank operations.**  
Role-based access control · Real-time inventory tracking · JWT authentication · Premium UI

</div>

---

## 📌 Overview

**BloodBank Pro** solves the real-world problem of manual, paper-based blood bank management. It connects three types of users — **Admins**, **Donors**, and **Hospitals** — through a single secure, intelligent platform.

| Feature | Description |
|---|---|
| 🔐 Role-Based Auth | Admin, Donor, Hospital — each with isolated dashboards |
| 💉 Live Inventory | Real-time blood stock tracking with low-stock alerts |
| 📋 Request System | Hospitals submit requests; admins approve/reject with auto inventory deduction |
| 🩸 Donation Tracking | Full donation history per donor with eligibility checks |
| 📊 Analytics Dashboard | Charts, trends, and statistics for admins |
| 🎨 Premium UI | Animations (Framer Motion), glassmorphism, responsive design |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | v19 | UI component framework |
| **Vite** | v8 | Build tool & dev server |
| **React Router DOM** | v7 | Client-side routing |
| **Axios** | v1.16 | HTTP API calls |
| **Framer Motion** | v12 | Animations & page transitions |
| **Recharts** | v3 | Charts & graphs |
| **React Hot Toast** | v2 | Toast notifications |
| **React Icons** | v5 | Icon library |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | LTS | JavaScript runtime |
| **Express.js** | v5 | REST API server |
| **MongoDB** | v8.2 | NoSQL database |
| **Mongoose** | v9 | MongoDB object modeling |
| **bcryptjs** | v3 | Password hashing |
| **jsonwebtoken** | v9 | JWT authentication |
| **dotenv** | v17 | Environment variables |
| **cors** | v2 | Cross-origin resource sharing |
| **nodemon** | v3 | Auto-restart on changes |

---

## 🗂️ Project Structure

```
Blood_management/
├── client/                      # React Frontend (Port 5173)
│   └── src/
│       ├── App.jsx              # Route definitions
│       ├── context/
│       │   └── AuthContext.jsx  # Global auth state
│       ├── services/
│       │   └── api.js           # All API calls (axios)
│       ├── routes/
│       │   └── ProtectedRoute.jsx  # Route guards
│       ├── layouts/
│       │   └── DashboardLayout.jsx # Sidebar + Navbar wrapper
│       ├── components/          # Reusable UI components
│       │   ├── Sidebar.jsx
│       │   ├── Navbar.jsx
│       │   ├── StatCard.jsx
│       │   ├── Modal.jsx
│       │   └── BloodInventoryGrid.jsx
│       └── pages/
│           ├── Landing.jsx      # Public home page
│           ├── Login.jsx        # Role-based login
│           ├── Register.jsx     # Registration
│           ├── admin/           # Admin pages (6)
│           ├── donor/           # Donor pages (2)
│           └── hospital/        # Hospital pages (4)
│
└── server/                      # Node.js Backend (Port 5000)
    ├── server.js                # Express entry point
    ├── .env                     # Environment config
    ├── seeder.js                # Demo data seeder
    ├── models/                  # MongoDB schemas
    │   ├── User.js
    │   ├── Donor.js
    │   ├── Hospital.js
    │   ├── BloodInventory.js
    │   └── BloodRequest.js
    ├── controllers/             # Business logic
    │   ├── authController.js
    │   ├── donorController.js
    │   ├── inventoryController.js
    │   ├── requestController.js
    │   └── dashboardController.js
    ├── routes/                  # API route definitions
    └── middleware/
        ├── authMiddleware.js    # JWT verification
        ├── roleMiddleware.js    # Role-based access
        └── errorMiddleware.js   # Global error handler
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS version)
- [MongoDB](https://www.mongodb.com/try/download/community) (v6+)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/Blood_management.git
cd Blood_management
```

### 2. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Configure Environment

Create `server/.env` (already included — update if needed):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bloodbank
JWT_SECRET=bloodbank_super_secret_jwt_key_2024
JWT_EXPIRE=7d
NODE_ENV=development
```

### 4. Start MongoDB
```bash
# Windows
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "C:\data\db"

# macOS / Linux
mongod --dbpath /data/db
```

### 5. Seed Demo Data (First Time Only)
```bash
cd server
npm run seed
```

### 6. Start the Application

```bash
# Terminal 1 — Backend
cd server
npm run dev
# → Runs on http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev
# → Runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser. ✅

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| 🛡️ **Admin** | admin@bloodbank.com | admin123 |
| 🩸 **Donor** | donor@bloodbank.com | donor123 |
| 🏥 **Hospital** | hospital@bloodbank.com | hospital123 |

---

## 👥 User Roles & Features

### 🛡️ Admin
- **Dashboard** — Live stats, blood inventory chart, low-stock alerts, monthly trends
- **Donors** — View, search, edit, record donations, delete donors
- **Inventory** — Add/remove/adjust blood stock, set alert thresholds, view history
- **Requests** — Approve (auto-deducts inventory) or reject hospital blood requests
- **Hospitals** — Manage registered hospitals, activate/deactivate accounts

### 🩸 Donor
- **Dashboard** — Personal stats, eligibility status, donation history
- **Profile** — Update personal information and change password

### 🏥 Hospital
- **Dashboard** — Overview of all submitted requests and statuses
- **Requests** — Submit new blood requests with priority levels
- **Inventory** — Read-only view of current blood stock availability
- **Profile** — Update hospital information

---

## 🔌 API Endpoints

### Auth (`/api/auth/`)
```
POST   /register     → Register new user
POST   /login        → Login and get JWT token
GET    /me           → Get current user (protected)
PUT    /password     → Change password
PUT    /profile      → Update profile
```

### Donors (`/api/donors/`)
```
GET    /             → Get all donors [Admin]
GET    /me           → Get own donor profile [Donor]
PUT    /:id          → Update donor [Admin]
POST   /:id/donate   → Record donation [Admin]
DELETE /:id          → Remove donor [Admin]
```

### Inventory (`/api/inventory/`)
```
GET    /             → Get all blood stock [Admin, Hospital]
POST   /             → Add/remove/adjust stock [Admin]
PUT    /:bg/threshold → Set min threshold [Admin]
GET    /alerts       → Get low-stock alerts [Admin]
```

### Blood Requests (`/api/requests/`)
```
POST   /             → Submit request [Hospital]
GET    /             → Get requests (filtered) [Admin, Hospital]
PUT    /:id/approve  → Approve + deduct inventory [Admin]
PUT    /:id/reject   → Reject request [Admin]
DELETE /:id          → Delete request [Admin]
```

### Dashboard (`/api/dashboard/`)
```
GET    /stats        → Stats, charts, trends [Admin]
GET    /hospitals    → All hospitals (paginated) [Admin]
DELETE /hospitals/:id → Remove hospital [Admin]
PUT    /users/:id/toggle → Activate/deactivate user [Admin]
```

---

## 🔒 Security

- **Password Hashing** — bcrypt with salt factor 12
- **JWT Authentication** — Tokens valid for 7 days, attached via `Authorization: Bearer <token>`
- **Route Protection** — Frontend `ProtectedRoute` guards; Backend `protect` + `authorize` middleware
- **Role Isolation** — Each role can ONLY access its own routes (403 for unauthorized access)
- **Input Validation** — Email normalization, required field checks, enum validation via Mongoose

---

## 🔄 Core Workflows

### Blood Donation → Inventory Update
```
Admin records donation for donor
  → donationHistory updated
  → lastDonationDate saved
  → totalDonations incremented
  → BloodInventory units auto-increased ✅
```

### Hospital Request → Approval → Inventory Deduction
```
Hospital submits blood request (status: pending)
  → Admin reviews and approves
  → System checks: inventory.units >= unitsRequired
  → If sufficient: inventory.units -= unitsRequired ✅
  → Request marked approved with admin note + timestamp
```

---

## 🗃️ Database Models

| Model | Purpose | Key Fields |
|---|---|---|
| `User` | Auth for all roles | name, email, password (hashed), role, isActive |
| `Donor` | Extended donor profile | userId, bloodGroup, age, donationHistory[], totalDonations |
| `Hospital` | Hospital info | userId, hospitalName, registrationNo, approvedStatus |
| `BloodInventory` | Stock per blood group | bloodGroup (unique), units, minThreshold, history[] |
| `BloodRequest` | Hospital requests | hospitalId, bloodGroup, units, priority, status |

---

## 📜 Available Scripts

### Server
```bash
npm run dev    # Start with nodemon (development)
npm start      # Start without nodemon (production)
npm run seed   # Seed demo data into MongoDB
npm run reset  # Clear all data from database
```

### Client
```bash
npm run dev    # Start Vite dev server
npm run build  # Build for production
npm run preview # Preview production build
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">
  <p>Built with ❤️ using the MERN Stack</p>
  <p>
    <strong>MongoDB</strong> · <strong>Express.js</strong> · <strong>React</strong> · <strong>Node.js</strong>
  </p>
</div>
