# SwiftParcel — Courier Booking & Tracking System

**Course:** CHARUSAT ITUE301 – Advanced Web Development Frameworks  
**Assessment:** Open-Book Practical Examination (Set A)  
**Roll Number:** 24AIML031 | **Batch:** B | **Date:** 08/12/2026

## Tech Stack
- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** `jsonwebtoken`, `bcrypt`
- **Caching:** `node-cache`
- **Background Processing:** Node.js `EventEmitter`

## Project Structure
```text
SwiftParcel/
├── frontend/          # React + Vite application
├── backend/           # Express REST API & Mongoose models
│   ├── config/        # Database connection & environment configuration
│   ├── models/        # Customer, Hub, Parcel Mongoose schemas
│   ├── routes/        # API route definitions
│   ├── controllers/   # Request handlers
│   ├── middleware/    # Auth, role, error & validation middleware
│   ├── events/        # EventEmitter setup
│   ├── listeners/     # Event listeners
│   ├── utils/         # Helper utilities & seed script
│   └── server.js      # Express entry point
├── .gitignore
└── README.md
```

## Environment Setup
1. Copy `backend/.env.example` to `backend/.env` and configure `MONGO_URI`, `JWT_SECRET`, and `PORT`.
2. Copy `frontend/.env.example` to `frontend/.env` and configure `VITE_API_URL`.

## Current Phase
- **Phase 1:** Project initialization, folder structure, environment templates, Mongoose models (`Customer`, `Hub`, `Parcel`), MongoDB connection module, and hub seed script.
