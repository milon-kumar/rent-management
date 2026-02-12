# Rental Management System (RMS)

Production-ready multi-building rental management: buildings, units, tenants, invoicing, partial/multi payments, advance tracking, reports, and analytics. Laravel + React (SPA) with Sanctum auth and Tailwind CSS.

## Stack

- **Backend:** Laravel 12, MySQL, Laravel Sanctum (token auth)
- **Frontend:** React 18, React Router (createBrowserRouter), Tailwind CSS, Vite
- **Database:** MySQL (local: user `root`, password `password`)

## Setup

1. **Environment**

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   In `.env` set:

   - `DB_CONNECTION=mysql`
   - `DB_DATABASE=rent_manage`
   - `DB_USERNAME=root`
   - `DB_PASSWORD=password`

2. **Database**

   ```bash
   php artisan migrate --force
   php artisan db:seed --force
   ```

   Default admin: **admin@example.com** / **password**

3. **Frontend**

   ```bash
   npm install
   npm run build
   ```

4. **Run**

   ```bash
   php artisan serve
   ```

   Open http://localhost:8000 and sign in with the seeded admin user.

   For dev with hot reload:

   ```bash
   npm run dev
   ```

   (Keep this in one terminal and `php artisan serve` in another.)

## Project layout

- **Plan & UI:** `PLAN.md`, `UI_DESIGN.md`
- **Backend:** `app/Http/Controllers/Api/`, `app/Services/`, `app/Models/`, `routes/api.php`
- **Frontend:** `resources/js/router.jsx`, `resources/js/pages/`, `resources/js/components/`

## Features

- **Buildings & units:** CRUD, image upload, soft delete
- **Tenants:** Multi-step add, advance/outstanding computed, invoice & payment history
- **Invoices:** Generate by month, no stored previous_due; due/status computed
- **Payments:** Rent / advance / other; partial payments; overpayment prevented
- **Reports:** Date range, total collected/due, advance due
- **Dashboard:** KPIs, defaulters, recent payments
- **Settings:** Agreement/invoice templates, defaults

All dues and statuses are computed from invoices and payments (no `previous_due` in DB).
