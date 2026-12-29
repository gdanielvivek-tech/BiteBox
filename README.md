# BiteBox — Good food, made memorable.

A full-stack food ordering and restaurant management platform built with **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB/Mongoose**.

BiteBox pairs a warm, editorial customer-facing ordering storefront with a secure, role-protected restaurant admin dashboard.

---

## Visual Identity & Design System

| Token | Hex | Usage |
| --- | --- | --- |
| Primary Background | `#F8F7F2` | Ivory canvas |
| Primary Brand | `#243D32` | Forest green buttons & primary actions |
| Accent | `#D77A50` | Terracotta highlights & ratings |
| Card Background | `#FFFFFF` | Product cards & form surfaces |
| Main Text | `#292C29` | Headings & body copy |
| Secondary Text | `#73766F` | Supporting labels & metadata |
| Border | `#EAE8E0` | Subtle structural dividers |

- **Typography:** `Playfair Display` (selected editorial headings) & `DM Sans` (navigation, UI, body, tables).
- **Spacing:** 8px spacing scale, ~1200px max desktop container width, responsive across mobile, tablet, laptop, and desktop.

---

## Project Structure

```
BiteBox/
├── plan.md                 # Project specification & development plan
├── package.json            # Root scripts (install, dev, seed, build, start)
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── public/images/      # Editorial food & brand photography
│   └── src/
│       ├── api/            # Axios instance & auth interceptors
│       ├── components/     # Reusable UI kit, layout & food cards
│       ├── context/        # Auth, Cart & Toast providers
│       ├── pages/          # Customer storefront & Admin dashboard pages
│       └── utils/          # Currency (INR), dates & status helpers
└── server/                 # Express + Mongoose REST API
    ├── uploads/            # Local image upload fallback directory
    └── src/
        ├── config/         # Environment, MongoDB & Cloudinary setup
        ├── controllers/    # Route handlers (auth, food, cart, order, admin…)
        ├── middleware/     # JWT auth, requireAdmin, multer & error handler
        ├── models/         # 9 Mongoose schemas with validation & indexes
        ├── routes/         # Modular REST route files
        ├── seed/           # Database seed script
        └── utils/          # Server-side pricing, coupon & JWT helpers
```

---

## Features

### Customer Storefront
- **Editorial Homepage:** Hero section, food categories, customer favourites, seasonal specials, brand pillars, kitchen story, real DB-backed customer reviews, newsletter signup, and footer.
- **Menu Discovery:** Search, 9 categories (`Biryani`, `Pizza`, `Burgers`, `South Indian`, `North Indian`, `Chinese`, `Snacks`, `Desserts`, `Beverages`), veg/non-veg filter, price filter, availability filter, and sorting.
- **Food Details:** Large imagery, customization option groups, optional add-ons, special instructions, wishlist toggle, customer reviews submission, and related dishes.
- **Shopping Cart & Coupons:** Persistent DB-backed cart with quantity controls, coupon validation (`WELCOME15`, `FEAST100`, `LUNCH10`), dynamic delivery fee, GST calculation, and server-side totals.
- **Checkout & Tracking:** Saved addresses, Cash on Delivery + optional Razorpay test mode integration, order item snapshots, and live 5-stage order tracking timeline (`Order placed` → `Order confirmed` → `Preparing food` → `Out for delivery` → `Delivered`).
- **Account Area:** Registration, login, profile updates, saved addresses CRUD, order history, one-click reorder, and wishlist.

### Secure Admin Dashboard (`/admin`)
- Protected by backend JWT verification + `requireAdmin` middleware.
- **Overview:** Revenue, orders, pending/completed counts, customers, available dishes, 14-day sales analytics chart (Recharts), recent orders, and bestsellers.
- **Menu Items:** Full CRUD, Cloudinary or local image upload, price updates, availability toggles, featured/seasonal flags.
- **Orders:** Search, filter by status, inspect full order snapshots, advance status stages, handle cancellations.
- **Customers:** Search directory and inspect per-customer order history.
- **Coupons:** Create, toggle active/inactive, delete coupons with usage limits, minimum order values, and expiry dates.
- **Reviews:** Moderate, feature on homepage, or delete reviews (automatically recalculates dish ratings).
- **Settings:** Configure restaurant details, contact info, delivery fee, free delivery threshold, tax rate, and open/closed status.

---

## Local Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example files:
- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env`

Set `MONGODB_URI` in `server/.env` to either a local MongoDB instance (`mongodb://127.0.0.1:27017/bitebox`) or a **MongoDB Atlas** connection string.

### 3. Seed Sample Data
```bash
npm run seed
```
Demo accounts created by the seed script:
- **Admin:** `admin@bitebox.in` / `Admin@12345`
- **Customer:** `ananya@example.com` / `Password@123`

Sample coupons: `WELCOME15`, `FEAST100`, `LUNCH10`.

### 4. Start Development Servers
Run in two terminals:
```bash
npm run dev:server
npm run dev:client
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

---

## Optional Integrations

- **Cloudinary:** Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`. When omitted, uploaded dish images are safely saved to `server/uploads/`.
- **Razorpay Test Mode:** Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env` (and `VITE_RAZORPAY_KEY_ID` in `client/.env`) to enable Razorpay signature-verified online payments alongside Cash on Delivery.

---

## Deployment Guide

- **Database:** MongoDB Atlas (free M0 cluster). Whitelist Render outbound IPs or `0.0.0.0/0` during setup.
- **Backend (Render):** Root directory `server`, build command `npm install`, start command `npm start`. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`.
- **Frontend (Vercel):** Root directory `client`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` to your Render API URL (`https://your-api.onrender.com/api`).

---

## Key Security Practices
- Passwords hashed with `bcrypt` (`bcryptjs`, 10 salt rounds) and excluded from JSON serialization.
- JWT authentication with `requireAdmin` role enforcement on all `/api/admin` and mutating resource routes.
- **Zero client-trusted pricing:** Cart totals, customization deltas, add-ons, coupons, tax, and delivery fees are recalculated strictly from MongoDB documents on the server.
- Order items store immutable price/name/option snapshots at purchase time.
- Helmet security headers, CORS allowlist, and API rate limiting.
