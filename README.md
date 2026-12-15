# PitStopNow — On-Demand Roadside Assistance & Mechanic Dispatch Platform (MERN)

A full-stack, multi-role emergency roadside breakdown and mechanic dispatch platform built with **MongoDB, Express.js, React (Vite), and Node.js**.

## Key Features
- **3-Role RBAC Architecture:** Dedicated workspaces for **Motorists (Customers)**, **Mechanics (Workshop Partners)**, and **Fleet Ops Admins**.
- **Atomic SOS Dispatch Claiming:** Uses MongoDB `findOneAndUpdate` atomic locking so two mechanics cannot claim the same breakdown request simultaneously.
- **4-Digit Arrival OTP Verification:** Mechanics must verify the motorist's 4-digit arrival OTP on-site before transitioning a rescue into `In Progress`.
- **Transparent Rate Cards & Itemized Invoicing:** Auto-calculates base dispatch fares by vehicle type (`2-Wheeler`, `4-Wheeler`, `EV`) and issue category, allowing mechanics to append itemized spare parts and labor charges.
- **Post-Rescue Rating Sync:** Customer ratings atomically recalculate the mechanic's rolling average rating.
- **Stateless Cloud Architecture:** Zero local disk file dependencies—deploys cleanly on **Render + Vercel + MongoDB Atlas**.

## Quick Start (Local PowerShell)

### 1. Start & Seed Backend
```powershell
cd server
npm install
copy .env.example .env
# Edit .env with your MongoDB Atlas MONGO_URI (or local mongodb://127.0.0.1:27017/pitstopnow)
npm run seed
npm run dev
```

### 2. Start Frontend (New Terminal)
```powershell
cd client
npm install
copy .env.example .env
npm run dev
```

Open **http://localhost:5173** and use the 1-click Demo Login buttons (`password123` for all):
- **Motorist:** `rohan@pitstopnow.in`
- **Mechanic:** `suresh.mech@pitstopnow.in`
- **Ops Admin:** `admin@pitstopnow.in`

## Deployment (Render + Vercel + MongoDB Atlas)
1. Push this repository to `https://github.com/mithun007mk/PitStopNow`.
2. On **Render**, deploy `server` as a **Web Service** (`npm install` / `npm start`) with `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` set in Environment Variables (or import `render.yaml`).
3. On **Vercel** (or Render Static Site), deploy `client` (`npm install && npm run build`, output `dist`) with `VITE_API_URL=https://<your-backend>.onrender.com/api`.
