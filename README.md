# Mini CRM

A clean, small-business Customer Relationship Management (CRM) web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **Lucide React**, **Prisma ORM**, and **SQLite**.

## Features

- **Dashboard**: Total customers, total/active/converted/lost leads, pipeline value breakdown, recent leads, and recent customer activities.
- **Customer Management**: Create, view, search, filter, edit, and delete customers, plus a full customer detail view showing linked leads and interaction history.
- **Lead Management**: Track sales opportunities with status stages (`New`, `Contacted`, `Interested`, `Converted`, `Lost`), potential value, source, quick inline status updates, and filtering.
- **Activity Management**: Record calls, meetings, emails, follow-ups, and notes either on the dedicated Activities page or directly inside a Customer Detail page.
- **Authentication & Settings**: Secure `bcryptjs` password hashing, HMAC-signed HttpOnly session cookies, protected routes via Next.js `proxy.ts`, profile updates, and password changes.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (already set up in `.env` for local development):
   ```env
   DATABASE_URL="file:./dev.db"
   AUTH_SECRET="mini-crm-local-dev-secret-change-in-production"
   ```

3. Push the Prisma schema to SQLite and seed sample data:
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` and sign in with the seeded demo account (or create a new account on `/register`):
   - **Email**: `admin@minicrm.local`
   - **Password**: `Password123!`

## Architecture Overview

- `prisma/schema.prisma` & `prisma/seed.ts`: SQLite database models (`User`, `Customer`, `Lead`, `Activity`) and idempotent sample data seeding.
- `src/lib/prisma.ts`: Singleton Prisma client for querying SQLite.
- `src/lib/auth.ts` & `src/proxy.ts`: Password hashing (`bcryptjs`), HMAC-SHA256 signed HttpOnly cookie sessions, and route protection.
- `src/lib/validations.ts`: Centralized Zod validation schemas shared across API endpoints.
- `src/app/api/*`: Next.js Route Handlers providing authenticated REST CRUD endpoints for auth, dashboard, customers, leads, and activities.
- `src/app/(dashboard)/*`: App Router pages and layouts wrapped in `Suspense` for clean loading states.
