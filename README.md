# 🎟️ EventHub — Event Management System

A full-stack MERN application for managing events end-to-end: creation, registration, QR ticketing, attendance tracking, and certificate generation.

## ✨ Features

**Admin**
- Login, Create/Edit/Delete Events
- View Registrations & Participants
- Mark Attendance (manual + **QR Scanner**)
- Download PDF Reports
- Generate Certificates (single + bulk)
- **Analytics Dashboard** (total events, registrations, attendance, leaderboard, popular events)

**User**
- Register / Login
- Browse & Search/Filter Events
- Register for Events (auto seat management)
- Get QR Ticket via **email** + in-app download
- Wishlist events ❤️
- Rate & review attended events ⭐
- Download Certificate after attendance ✅
- Countdown timer on event pages ⏰

## 🧱 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Extras | qrcode, pdfkit, multer, nodemailer, html5-qrcode |

## 📁 Folder Structure

```
event-management/
├── client/                # React frontend
│   └── src/
│       ├── components/    # Navbar, Footer, EventCard, AdminLayout, etc.
│       ├── pages/         # Home, Login, Events, admin/*, etc.
│       ├── context/       # AuthContext
│       ├── services/      # Axios instance
│       └── routes/        # ProtectedRoute, AdminRoute
└── server/                # Express backend
    ├── controllers/
    ├── routes/
    ├── models/            # User, Event, Registration
    ├── middleware/         # auth, upload, error
    ├── utils/             # QR, PDF, certificate, email generators
    ├── uploads/           # event images + generated certificates
    └── server.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- A Gmail (or SMTP) account for sending ticket emails (use an **App Password**, not your real password)

### 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string
- `EMAIL_USER` / `EMAIL_PASS` — for sending QR tickets (optional; registration still works if email fails)

Create the first admin account:
```bash
npm run seed:admin
```
Default credentials (change in `.env`): `admin@events.com` / `Admin@123`

Start the server:
```bash
npm run dev
```
Runs on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Runs on `http://localhost:5173`

## 🔌 API Reference

### Auth
| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Private |
| PUT | `/api/auth/profile` | Private |

### Events
| Method | Route | Access |
|---|---|---|
| GET | `/api/events` | Public (search, category, upcoming, page, limit query params) |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Admin (multipart/form-data, field `image`) |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/wishlist` | Private |
| POST | `/api/events/:id/rate` | Private |
| GET | `/api/events/analytics/summary` | Admin |

### Registrations
| Method | Route | Access |
|---|---|---|
| POST | `/api/registrations/register-event` | Private |
| GET | `/api/registrations/my-events` | Private |
| GET | `/api/registrations/:id` | Private (owner/admin) |
| GET | `/api/registrations/participants/:eventId` | Admin |

### Attendance
| Method | Route | Access |
|---|---|---|
| POST | `/api/attendance/scan-qr` | Admin |
| PUT | `/api/attendance/:id` | Admin |

### Certificates
| Method | Route | Access |
|---|---|---|
| GET | `/api/certificates/:registrationId` | Private (owner/admin) |
| POST | `/api/certificates/generate/:eventId` | Admin (bulk) |

### Reports
| Method | Route | Access |
|---|---|---|
| GET | `/api/reports/event/:eventId` | Admin (downloads PDF) |

## 🔄 Workflow

Admin Login → Create Event → User Registers/Logs in → Registers for Event → QR Code Generated + Emailed → User Downloads Ticket → Event Day → Admin Scans QR → Attendance Marked → Certificate Generated → User Downloads Certificate

## 📌 Notes
- Uploaded images and generated certificates are served from `/uploads` on the backend and stored under `server/uploads/`.
- One user can register only once per event (enforced by a unique DB index).
- Certificates can only be downloaded after attendance is marked.
- The QR scanner (admin Attendance page) uses your device camera via `html5-qrcode` — allow camera permissions in the browser.
