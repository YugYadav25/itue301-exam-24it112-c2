# MediSlot Clinic Appointment Booking System (Set B)

**Course:** ITUE301 — Advanced Web Development Frameworks (B.Tech. Semester 5, AY 2026-27)  
**Repository:** `itue301-exam-24it112-B`

## 1. Overview

MediSlot is a full-stack clinic appointment booking platform built with React (Vite), Express.js, and MongoDB (Mongoose). Patients can register, log in, view available doctors with live fee calculation (in-person vs. 20% discounted video visit), book non-overlapping 30-minute clinic slots (`09:00`–`12:30`), filter appointments client-side, and cancel bookings. Doctors can toggle availability (invalidating the `node-cache` doctor list) and move appointments forward through `booked → checked-in → in-consultation → completed`. Appointment bookings trigger an asynchronous `EventEmitter` SMS reminder listener without delaying the `201` API response.

## 2. Technologies Used

- **Frontend:** React 18 (Vite), React Router DOM v6, Context API (`AuthContext`), Fetch API, CSS3
- **Backend:** Node.js, Express.js, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events` (`EventEmitter`), `dotenv`, `cors`
- **Database:** MongoDB with Mongoose ODM

## 3. Project Folder Structure

```text
itue301-exam-24it112-B/
├── .env.example
├── .gitignore
├── AGENTS.md
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   └── utils/
│       ├── cache.js
│       └── constants.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── services/
            └── api.js
```

## 4. Prerequisites & Installation

- Node.js (v18+ recommended; tested on Node v24.12.0) and npm
- MongoDB (local `mongod` on port `27017` or a MongoDB Atlas connection URI)

Clone the repository:
```bash
git clone https://github.com/YugYadav25/itue301-exam-24it112-B.git
cd itue301-exam-24it112-B
```

## 5. Environment Variable Configuration

Never commit actual `.env` files. Copy `.env.example` into `.env` inside both `backend/` and `frontend/`:

**`backend/.env`** (see `backend/.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_jwt_secret
```

**`frontend/.env`** (see `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## 6. MongoDB Configuration & Seeding

1. Start your local MongoDB server (`mongod`) or create a free cluster on MongoDB Atlas and place its connection string in `backend/.env` as `MONGO_URI`.
2. Seed the initial doctors (4 doctors, including 1 unavailable) and sample user accounts:
```bash
cd backend
npm install
npm run seed
```

Seeded accounts created by `seed.js`:
- **Doctor:** `doctor@medislot.com` / `Doctor@123` (`role: "doctor"`)
- **Patient:** `patient@medislot.com` / `Patient@123` (`role: "patient"`)

## 7. Backend Setup & Run Instructions

```bash
cd backend
npm install
npm start
# or: node server.js
```
The API server starts on `http://localhost:5000` (or the configured `PORT`).

## 8. Frontend Setup & Run Instructions

```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173`.

To build for production and verify the lazy-loaded `DoctorPanel` chunk:
```bash
cd frontend
npm run build
```

## 9. REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role always forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue a 1-hour JWT (`{ id, role }`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with consultation fees (`node-cache`, 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle doctor `isAvailable` and invalidate `doctors:all` cache key |
| `POST` | `/api/v1/appointments` | Patient | Validate slot, prevent clashes, compute fee server-side, save (`201`), emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first with populated doctor info |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance appointment forward: `booked → checked-in → in-consultation → completed` |

## 10. Measurements & Analysis

### Task 2 — Lazy Loading Bundle-Size Measurement
Measured using `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Bundle File | Main JS Bundle Size | Gzipped Size | Separate Lazy Chunk |
| :--- | :--- | :--- | :--- | :--- |
| Before lazy loading (eager import of `DoctorPanel`) | `dist/assets/index-1wzVWvik.js` | `177.85 kB` | `57.34 kB` | None |
| After lazy loading (`React.lazy` + `Suspense` for `DoctorPanel`) | `dist/assets/index-DRZAW733.js` | `176.81 kB` | `57.29 kB` | `dist/assets/DoctorPanel-BTlfchJj.js` (`2.38 kB`, gzip `1.09 kB`) |

### Task 3 — Richardson Maturity Model Level
MediSlot's API reaches **Level 2 (HTTP Verbs and Status Codes)** of the Richardson Maturity Model because it exposes resource-oriented endpoints (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and pairs specific HTTP methods (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed hypermedia controls (HATEOAS links).

### Task 5(b) — Cache Response-Time Evidence (`GET /api/v1/doctors`)
Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times in Postman once connected to MongoDB:

| Request Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | _pending Postman measurement_ | _pending Postman measurement_ |
| Run 2 | _pending Postman measurement_ | _pending Postman measurement_ |
| Run 3 | _pending Postman measurement_ | _pending Postman measurement_ |
| **Average** | **_pending_** | **_pending_** |

**Interpretation:** `X-Cache: HIT` requests are served directly from in-memory `node-cache` without a MongoDB round-trip or query serialization, resulting in substantially lower and more consistent response times than `X-Cache: MISS` requests.

### Task 5(d) — Horizontal Scaling Analysis (3 Load-Balanced Instances)
When running 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent because `PATCH /api/v1/doctors/:id` only invalidates the cache on the instance that handled the request while the other two keep serving stale availability; replacing it with a shared external cache such as **Redis** fixes cache coherence. An in-process `EventEmitter` only executes listeners inside the single Node process (dropping pending reminders if that instance restarts) and should be replaced with a durable message queue/broker like **BullMQ (Redis)** or **RabbitMQ**. Finally, the `findOne` + `create` slot-clash check suffers from a race condition across concurrent requests hitting different instances, which must be solved by enforcing a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (for `status: { $ne: 'cancelled' }`) or a distributed lock so every backend instance remains **stateless**.
