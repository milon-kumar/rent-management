# RMS Design System — Enterprise SaaS

Premium, enterprise-grade UI for the Rental Management System. Target: property managers, real estate companies, building owners, accountants.

---

## Design style

- **Modern SaaS** (Stripe, Linear, Notion, Airbnb inspired)
- Clean spacing, soft shadows, subtle gradients
- Light glass morphism (backdrop blur where used)
- **Rounded corners:** small (`rounded-sm`) throughout
- **Typography:** Inter (primary), system fallback
- **Icons:** Lucide React

---

## Color palette

| Role        | Light mode     | Usage                    |
|------------|----------------|--------------------------|
| Primary    | Indigo `#4F46E5` | CTAs, links, active states |
| Secondary  | Emerald `#059669` | Success, collect, confirm |
| Background | `#F8FAFC`      | Page background          |
| Card       | `#FFFFFF`      | Cards, modals            |
| **Status** |                |                          |
| Paid       | Green `#10B981`  | Invoice paid             |
| Partial    | Amber `#F59E0B`  | Invoice partial          |
| Unpaid     | Red `#EF4444`    | Invoice unpaid, dues     |
| Advance    | Blue `#3B82F6`   | Advance-related          |

**Dark mode:** CSS variables in `resources/css/app.css` (`.dark`). Toggle via header (sun/moon). Sidebar and cards use `var(--rms-bg-*)`.

---

## Layout

- **Collapsible sidebar** (`AppSidebar.jsx`): 256px expanded, 72px collapsed. Lucide nav icons. Active = indigo highlight.
- **Top navbar** (`AppHeader.jsx`): Search bar, theme toggle, notifications bell, user dropdown (profile, logout).
- **Main content:** `main` with padding; card-based sections.
- **Responsive:** Sidebar becomes overlay on mobile; hamburger in header opens it.

---

## Components

### Shared UI

- **StatCard** (`components/ui/StatCard.jsx`): Metric card with label, value, optional sub, icon, variant (default, primary, success, warning, danger).
- **Skeleton / DashboardSkeleton** (`components/ui/Skeleton.jsx`): Loading pulse.
- **ConfirmDialog** (`components/ui/ConfirmDialog.jsx`): Delete/confirm modal.

### Cards

- **rms-card** (class): `rounded-2xl`, border, shadow, hover shadow. Use for all content cards.
- **ChartCard**: Wrapper for charts with title and consistent padding.

### Tables

- **rms-table-row** (class): Row hover effect (light primary tint).
- Clean headers: uppercase, tracking, muted color.

### Status badges

- **Paid:** `bg-emerald-100 text-emerald-800` (dark: `dark:bg-emerald-900/30 dark:text-emerald-400`)
- **Partial:** `bg-amber-100 text-amber-800`
- **Unpaid:** `bg-red-100 text-red-800`
- **Advance:** `bg-blue-100 text-blue-800`

---

## Pages (structure)

| Page        | Summary cards | Charts / lists | Notes                          |
|------------|----------------|----------------|--------------------------------|
| **Dashboard** | 8 metrics (buildings, units, rented, available, rent month, collected, outstanding, advance due) | Monthly collection trend (line), Occupancy (donut), Due trend (bar), Defaulter table, Recent payments | Building filter; tabs for deeper analytics |
| **Buildings** | — | Grid + table toggle; building cards (image, name, location, unit count, status badge) | Add/Edit modal, delete confirm |
| **Units**    | — | Under building; status badges; rent highlight; image slider | Available, Rented, Maintenance, Reserved |
| **Tenants**  | — | List; multi-step form wizard; profile (photo, unit, advance progress, outstanding, invoice table, payment timeline) | — |
| **Invoices** | — | Monthly generation; bill breakdown; due display; payment history; status badge; print-friendly (A4) | Add payment modal |
| **Payments** | — | Add payment modal (type, amount, date, method); overpayment validation; history log | — |
| **Reports**  | Summary cards | Filters (date, building, unit, tenant, status); export PDF/Excel; bar & line charts; advance due summary | — |
| **Settings** | — | Agreement template, invoice template, default bills, late fee, SMS template (rich text / form editors) | — |

---

## Micro-interactions

- **Buttons:** `active:scale(0.98)`; transition on shadow and transform.
- **Cards:** Hover shadow lift (`rms-card`).
- **Modals:** Optional enter/exit classes (`rms-modal-enter`, etc.) for scale + opacity.
- **Skeleton:** `rms-skeleton` pulse animation.
- **Counters:** `rms-count` for subtle number-in animation (where used).

---

## Mobile

- **Bottom navigation:** Optional; can be added for primary nav on small screens.
- **Sidebar:** Overlay; close on route or overlay tap.
- **Tables:** Horizontal scroll or card layout per row.
- **Filters:** Stack or sheet on mobile.

---

## File map

| Asset            | Path |
|------------------|------|
| Theme (CSS vars) | `resources/css/app.css` |
| Theme toggle     | `context/ThemeContext.jsx` |
| Sidebar          | `components/layout/AppSidebar.jsx` |
| Header           | `components/layout/AppHeader.jsx` |
| Main layout      | `components/layout/MainLayout.jsx` |
| StatCard         | `components/ui/StatCard.jsx` |
| Skeleton         | `components/ui/Skeleton.jsx` |

---

## Usage

- Use **design tokens** where possible: `var(--rms-bg-page)`, `var(--rms-primary)`, etc.
- Use **Lucide** for all icons.
- Prefer **rounded-xl** / **rounded-2xl** for containers and buttons.
- Keep **spacing** consistent: `gap-4`, `gap-6`, `p-4`, `p-6`.
- **Dark mode:** Add `dark:` variants for text, borders, and backgrounds on new components.
