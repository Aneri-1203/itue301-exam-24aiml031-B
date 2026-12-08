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
1. Copy `backend/.env.example` to `backend/.env` and configure `MONGO_URI` (`mongodb://127.0.0.1:27017/swiftparcel`), `JWT_SECRET`, and `PORT`.
2. Copy `frontend/.env.example` to `frontend/.env` and configure `VITE_API_URL`.
3. Seed hubs: `cd backend && npm run seed`
4. Create an agent account safely (never via public registration):
   ```bash
   cd backend
   node utils/seedAgent.js agent@swiftparcel.local <strong-password> "Operations Agent"
   ```
   Or promote an existing account directly in MongoDB (`mongosh` / Compass):
   ```js
   db.Customer.updateOne({ email: "agent@swiftparcel.local" }, { $set: { role: "agent" } })
   ```

## Frontend Bundle Size Measurement (Task 2 — Lazy Loading)

| Build Configuration | Main JS Bundle (`index-*.js`) | Main JS Gzip | Separate Route Chunk |
|---|---|---|---|
| Baseline (Before `React.lazy` on `AgentPanel`) | `273.36 kB` (`dist/assets/index-DWAd4sCN.js`) | `86.19 kB` | None |
| Final (After `React.lazy` + `Suspense` on `AgentPanel`) | `274.58 kB` (`dist/assets/index-ButBQuFe.js`) | `86.75 kB` | `0.89 kB` (`dist/assets/AgentPanel-BnTOQGwk.js`, gzip `0.43 kB`) |

> Measured with `vite build` (`vite v8.4.2`). `AgentPanel` is split into `AgentPanel-BnTOQGwk.js` and is only downloaded when `/agent` is opened; the ~`1.22 kB` difference in the main bundle reflects Vite's async chunk preloader/loader runtime compared to the lightweight `0.89 kB` placeholder component.

## Cache Performance Measurements (Task 5 — Postman)

| Request | Attempt 1 | Attempt 2 | Attempt 3 | Average |
|---|---:|---:|---:|---:|
| MISS | _Pending (Postman)_ | _Pending (Postman)_ | _Pending (Postman)_ | _Pending_ |
| HIT | _Pending (Postman)_ | _Pending (Postman)_ | _Pending (Postman)_ | _Pending_ |

Cache `HIT` requests serve `hubs:all` directly from in-memory `NodeCache` without querying MongoDB, avoiding database round-trip and serialization latency compared to `MISS` requests.

## Scaling Analysis (Task 5 — Multi-Instance Architecture)

When SwiftParcel scales horizontally to three backend instances behind a load balancer, each Node.js process maintains its own isolated in-memory `node-cache`, so updating a hub on one instance leaves stale `hubs:all` data on the other two instances until their 60-second TTL expires. Similarly, an in-process `EventEmitter` only dispatches events inside the single process that emitted them and cannot trigger listeners across separate instances. Replacing local `node-cache` with a shared **Redis** cache ensures consistent cache reads and immediate global invalidation across all instances, while using a distributed message broker/queue (**RabbitMQ**, **Kafka**, or **Redis-based queues**) guarantees reliable cross-instance background notification processing. Externalizing both caching and asynchronous messaging keeps every backend instance **stateless**, allowing the load balancer to route requests freely and scale instances independently.

## Current Phase
- **Phase 1:** Project initialization, folder structure, environment templates, Mongoose models (`Customer`, `Hub`, `Parcel`), MongoDB connection module, and hub seed script.
- **Phase 2:** Express REST API (8 endpoints), middleware pipeline (`requestLogger`, `authGuard`, `authorize`, `validateParcel`, 404 & global error handler), JWT authentication, and server-side parcel business rules.
- **Phase 3:** React component architecture (`ParcelCard`, `NavBar`, `ProtectedRoute`, `AuthContext`, pages, responsive CSS, and React Router routes).
- **Phase 4:** Frontend API integration (`VITE_API_URL`, login, hubs, booking, parcel list with status filter, parcel cancellation, 401 auto-logout, and lazy-loaded `AgentPanel`).
- **Phase 5:** `node-cache` (`hubs:all`, 60-second TTL, `X-Cache: MISS`/`HIT`, invalidation on `PATCH /api/v1/hubs/:id`) and shared `EventEmitter` (`parcel-booked` with 2-second non-blocking SMS notification listener).
