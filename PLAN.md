# Rental Management System (RMS) — Full Plan & Architecture

## 1. System Overview

Multi-building rental management with admin panel, buildings, units, tenants, invoicing, partial/multi payments, advance tracking, reports, settings, and analytics dashboard.

### Core Principles
- **Clean Architecture**: Controllers → Services → Repositories (where needed) → Models
- **REST API**: Stateless, resource-based endpoints
- **Sanctum Auth**: Token-based authentication for SPA
- **Dynamic Calculations**: No stored `previous_due`; all dues computed from invoices and payments
- **Transactions**: Invoice generation and payment recording use DB transactions

---

## 2. Tech Stack

| Layer        | Technology |
|-------------|------------|
| Backend     | Laravel 11.x, PHP 8.2+ |
| Frontend    | React 18, Vite, React Router (createBrowserRouter) |
| Database    | MySQL (root / password) |
| Auth        | Laravel Sanctum (SPA token) |
| Styling     | Tailwind CSS (mobile-first) |
| Validation  | Laravel Form Requests + frontend validation |
| Export      | PDF (invoice), Excel (reports) |

---

## 3. Database Schema (Normalized)

### 3.1 Core Tables

```
buildings
├── id (PK)
├── name
├── type (enum: building, shop)
├── address
├── location
├── image (nullable)
├── description (nullable)
├── status (enum: active, inactive)
├── created_at, updated_at, deleted_at (soft delete)
```

```
units
├── id (PK)
├── building_id (FK → buildings)
├── name
├── rent_amount (decimal)
├── advance_required (decimal)
├── gas_default (decimal)
├── water_default (decimal)
├── electricity_type (enum: fixed, meter)
├── internet_default (decimal)
├── other_default (decimal)
├── status (enum: available, rented, maintenance, reserved)
├── created_at, updated_at, deleted_at
```

```
tenants
├── id (PK)
├── building_id (FK)
├── unit_id (FK)
├── name
├── profession (nullable)
├── work_location (nullable)
├── family_members (nullable)
├── advance_required (decimal)
├── rent_start_date (date)
├── agreement_start (date)
├── agreement_end (date)
├── status (enum: active, left, notice, blacklisted)
├── note (nullable)
├── created_at, updated_at, deleted_at
```

```
tenant_photos (1 tenant → many photos)
├── id (PK)
├── tenant_id (FK)
├── path
├── created_at
```

```
invoices
├── id (PK)
├── tenant_id (FK)
├── building_id (FK)
├── unit_id (FK)
├── month (YYYY-MM, unique per tenant_id)
├── rent_amount, gas, water, electricity, internet, other (decimals)
├── total_amount (decimal)
├── created_at, updated_at, deleted_at
```
**No previous_due column.**

```
payments
├── id (PK)
├── tenant_id (FK)
├── invoice_id (nullable — null for advance-only payments)
├── type (enum: rent, advance, other)
├── amount (decimal)
├── payment_method (string)
├── payment_date (date)
├── note (nullable)
├── created_at, updated_at
```

### 3.2 Supporting Tables
- **users**: id, name, email, password, etc. (Laravel default + Sanctum)
- **settings**: key-value or structured (agreement template, invoice template, late fee, SMS templates)
- **password_reset_tokens**, **personal_access_tokens** (Sanctum)

### 3.3 Indexes
- `invoices(tenant_id, month)` UNIQUE
- `payments(tenant_id)`, `payments(invoice_id)`, `payments(payment_date)`
- `units(building_id)`, `tenants(building_id)`, `tenants(unit_id)`

---

## 4. Business Logic (Computed, Not Stored)

| Concept | Formula |
|--------|--------|
| Advance due | `tenant.advance_required - SUM(payments WHERE type='advance' AND tenant_id=X)` |
| Invoice due | `invoice.total_amount - SUM(payments WHERE invoice_id=X AND type='rent')` |
| Total outstanding | `SUM(invoices.total_amount for tenant) - SUM(rent payments for tenant)` |
| Previous dues | Sum of (invoice_due) for all unpaid/partial invoices for tenant (no DB column) |
| Invoice status | Unpaid / Partial / Paid based on paid vs total_amount |

### Guards
- Prevent duplicate invoice for same tenant + month
- Prevent overpayment: payment amount + existing payments for invoice ≤ invoice total (for rent type)
- Use DB transactions for: create invoice, add payment, bulk invoice generation

---

## 5. Backend Structure (Laravel)

```
app/
├── Http/
│   ├── Controllers/Api/
│   │   ├── AuthController.php
│   │   ├── BuildingController.php
│   │   ├── UnitController.php
│   │   ├── TenantController.php
│   │   ├── InvoiceController.php
│   │   ├── PaymentController.php
│   │   ├── ReportController.php
│   │   ├── DashboardController.php
│   │   └── SettingsController.php
│   └── Requests/ (Form Requests per resource)
├── Services/
│   ├── InvoiceService.php      (generate, totals, due calculation)
│   ├── PaymentService.php      (add payment, advance/rent split)
│   ├── ReportService.php
│   └── DashboardService.php
├── Models/
│   ├── Building.php, Unit.php, Tenant.php, Invoice.php, Payment.php
│   └── TenantPhoto.php, Setting.php
└── Exports/ (e.g. ReportsExport Excel, InvoicePdf)
```

### API Route Conventions (REST)
- `POST /api/login`, `POST /api/logout`, `GET /api/user`
- `GET/POST /api/buildings`, `GET/PUT/DELETE /api/buildings/{id}`
- `GET/POST /api/units`, `GET/PUT/DELETE /api/units/{id}`, `PATCH /api/units/{id}/status`
- `GET/POST /api/tenants`, `GET/PUT/DELETE /api/tenants/{id}`, `GET /api/tenants/{id}/invoices`, `GET /api/tenants/{id}/payments`
- `GET/POST /api/invoices`, `GET/PUT/DELETE /api/invoices/{id}`, `GET /api/invoices/{id}/payments`, `POST /api/invoices/generate`
- `GET/POST /api/payments`, `GET /api/payments/{id}`
- `GET /api/reports` (query: date_from, date_to, building_id, unit_id, tenant_id, status)
- `GET /api/dashboard`
- `GET/PUT /api/settings`

All API routes (except login) wrapped in `auth:sanctum`.

---

## 6. Frontend Structure (React)

```
resources/js/
├── index.jsx
├── App.jsx
├── router.jsx                    # createBrowserRouter
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── buildings/ (List, Create, Edit, View)
│   ├── units/ (List, Create, Edit)
│   ├── tenants/ (List, Create/Steps, Edit, View)
│   ├── invoices/ (List, Create, Edit, Detail, Generate)
│   ├── payments/ (Add payment modal used in invoice/tenant)
│   ├── reports/ (ReportPage with filters and exports)
│   └── settings/ (SettingsPage)
├── components/
│   ├── layout/ (Sidebar, Header, MainLayout, MobileNav)
│   ├── ui/ (Button, Input, Select, Modal, ConfirmDialog, Card, Badge, Table, Pagination)
│   ├── forms/ (BuildingForm, UnitForm, TenantStepForm, InvoiceForm, PaymentModal)
│   └── charts/ (MonthlyTrend, DueTrend, OccupancyChart)
├── hooks/ (useAuth, useApi, usePagination)
├── services/ (api.js, auth.js)
├── store/ or context/ (AuthContext)
└── utils/ (formatters, validators)
```

### Routing (router.jsx)
- `/login` → Login
- `/` → MainLayout (sidebar) → outlet: Dashboard
- `/buildings`, `/buildings/new`, `/buildings/:id/edit`
- `/units`, `/units/new`, `/units/:id/edit`
- `/tenants`, `/tenants/new`, `/tenants/:id`, `/tenants/:id/edit`
- `/invoices`, `/invoices/generate`, `/invoices/:id`
- `/reports`
- `/settings`
- 404 fallback

---

## 7. Implementation Phases

| Phase | Scope | Deliverables |
|-------|--------|--------------|
| **1. Foundation** | Laravel install, MySQL, Sanctum, migrations, seeders (1 admin user) | DB ready, auth working |
| **2. Backend core** | Buildings, Units, Tenants CRUD APIs + validation + services | API for buildings, units, tenants |
| **3. Invoicing & payments** | Invoice generation, payment recording, due logic in services | Invoice + Payment APIs, no previous_due |
| **4. Frontend scaffold** | Vite + React + Router + Tailwind + layout + auth flow | Login, sidebar, dashboard shell |
| **5. Building & Unit UI** | CRUD pages, modals, confirm delete, image upload | Building & Unit modules complete |
| **6. Tenant UI** | Multi-step form, view page (advance due, outstanding, history) | Tenant module complete |
| **7. Billing UI** | Invoice list/generate/detail, payment modal, print/PDF | Billing module complete |
| **8. Reports & Dashboard** | Filters, charts, Excel/PDF export, dashboard widgets | Reports + Dashboard |
| **9. Settings & polish** | Settings API + UI, agreement/invoice templates, late fee, SMS | Settings module, error handling, responsive pass |

---

## 8. UI/UX Guidelines (Summary)

- **Layout**: Sidebar (collapsible on mobile) + top bar + main content.
- **Tailwind**: Mobile-first (sm:, md:, lg:), consistent spacing (4, 6, 8), clear typography.
- **Components**: Reusable Button, Input, Select, Modal, ConfirmDialog, Card, Badge, DataTable with search/filter/pagination.
- **Forms**: Modal forms where appropriate; multi-step for tenant creation; validation feedback.
- **Feedback**: Loading states, success/error toasts, confirmation before delete.
- **Export**: Print button for invoice (same page or PDF), Excel for reports.

---

## 9. Security & Quality

- **Validation**: Form Requests on backend; frontend validation for UX.
- **Authorization**: Middleware/Policy so only authenticated admin can access.
- **Soft deletes**: On buildings, units, tenants, invoices.
- **Overpayment**: Check in PaymentService before recording rent payment.
- **Duplicate invoice**: Unique (tenant_id, month) + check in InvoiceService.
- **Transactions**: Invoice generation and payment creation in transactions.
- **Error handling**: Try-catch in controllers, consistent API error format (`message`, `errors`).

---

## 10. File Checklist (High Level)

**Backend**
- Migrations: buildings, units, tenants, tenant_photos, invoices, payments, settings
- Models with relationships, casts, soft deletes
- Form Requests, API Controllers, Services
- Routes in `api.php` with Sanctum
- Seeders: UserSeeder, optional demo data

**Frontend**
- `router.jsx` with all routes
- Layout (Sidebar, Header, MainLayout)
- Pages per module
- Shared UI components and forms
- API service + auth context
- Tailwind config and mobile-first styles

This plan is the single source of truth for the RMS implementation. Next: **UI_DESIGN.md** for detailed screens and components.
