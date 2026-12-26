# CoreDesk (BusinessFlow) — Multi-Role SaaS Operations & Booking Platform

> Full-stack business operations and appointment scheduling platform with role-based dashboards (Admin, Staff, Customer), a 5-step customer booking flow, CRM, invoicing views, and a configurable CMS.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)

**Live Demo:** [core-desk-roan.vercel.app](https://core-desk-roan.vercel.app) · **Repo:** [github.com/YASH1702/CoreDesk](https://github.com/YASH1702/CoreDesk)

---

## 📸 Screenshots

> *Drop screenshots into `docs/screenshots/` and uncomment the lines below:*

<!--
![Landing Page](docs/screenshots/landing.png)
![5-Step Booking Wizard](docs/screenshots/booking.png)
![Admin Dashboard](docs/screenshots/admin-dashboard.png)
-->

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    Public["Public Website & 5-Step Booking Flow\nNext.js 15 App Router + Tailwind CSS 3.4"] --> Server
    Admin["Admin Dashboard\nServices / CRM / Invoices / Team / CMS"] --> Server
    Staff["Staff Portal\nDaily Agenda & Appointments"] --> Server
    Cust["Customer Portal\nBookings & Rescheduling"] --> Server

    Server["Server Layer\nNextAuth.js JWT • Server Actions • API Routes • Zod"]
    Server --> Jobs["Inngest\nAsync Events & Workflows"]
    Server --> ORM["Prisma ORM 5.22"]
    ORM --> DB[("PostgreSQL (Supabase)")]
```

---

## ✨ Key Features

- **Configurable Industry Archetypes:** Templates adaptable for gyms, salons, clinics, agencies, and consulting practices.
- **Role-Based Dashboards (RBAC):**
  - **Admin:** Operations overview, appointment queue, service CRUD, CRM client records, invoices ledger, team roster, and CMS editor.
  - **Staff / Specialist:** Daily agenda and assigned booking views.
  - **Customer:** Self-service booking history, `.ics` calendar export, and reschedule/cancellation portal.
- **5-Step Booking Portal:** Service selection → staff picker → date/time slots → customer details → simulated checkout confirmation.
- **No-Code CMS Editor:** Update hero headlines, copy, and SEO metadata directly from the dashboard.
- **Motion & Polish:** Responsive UI powered by Framer Motion, GSAP, and Three.js visual accents.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS 3.4, Framer Motion, GSAP, Three.js |
| **Backend** | Next.js Server Actions, API Route Handlers, Zod, React Hook Form, Inngest |
| **Auth** | NextAuth.js v4 (JWT + Credentials, `bcryptjs`) |
| **Database & ORM** | PostgreSQL (Supabase), Prisma ORM 5.22 |
| **Payments** | Stripe SDK (`stripe`) — checkout simulation mode for local/demo environments |

---

## 🚀 Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure .env with DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL

# 3. Push schema & seed demo data
npx prisma generate
npx prisma db push
npx prisma db seed

# 4. Run dev server
npm run dev
```
Open `http://localhost:3000`.

### Demo Accounts (Seeded)
| Role | Email | Password | Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `owner@coredesk.com` | `password123` | `/dashboard/admin` |
| **Staff** | `marcus.chen@coredesk.com` | `password123` | `/dashboard/staff` |
| **Customer** | `alex.morgan@gmail.com` | `password123` | `/dashboard/customer` |

---

## 🗺️ Roadmap / Hardening Notes

- Enforce real multi-tenant `businessId` scoping across all server actions
- Connect real-time availability engine directly to booking slot picker
- Replace checkout simulation with live Stripe PaymentIntents + signed webhook verification

---

## 👨‍💻 Author

**Yashwant Kariha** — Full-Stack & AI Software Engineer  
[Portfolio](https://portfolio3-d-iota-five.vercel.app) · [LinkedIn](https://www.linkedin.com/in/yashwant-kariha-740630207/) · [GitHub](https://github.com/YASH1702)
