# Rental Management System — Full UI Design

Mobile-first, Tailwind CSS, responsive admin dashboard. All dimensions and components are designed for small screens first, then scaled up.

---

## 1. Design Tokens (Tailwind)

| Token | Value | Usage |
|-------|--------|--------|
| Primary | `slate-800` / `indigo-600` | Headers, primary buttons, links |
| Surface | `white`, `slate-50` | Cards, sidebar, content area |
| Border | `slate-200` | Dividers, inputs, cards |
| Text primary | `slate-900` | Headings, body |
| Text secondary | `slate-600` | Labels, hints |
| Success | `emerald-600` | Paid, success states |
| Warning | `amber-600` | Partial, due soon |
| Danger | `red-600` | Unpaid, delete, errors |
| Radius | `rounded-lg` (8px), `rounded-xl` (12px) | Cards, modals, buttons |
| Shadow | `shadow-sm`, `shadow-md` | Cards, modals, dropdowns |
| Spacing | `p-4` (16px), `gap-4`, `space-y-4` | Consistent rhythm |

---

## 2. Global Layout

### 2.1 Structure
```
┌─────────────────────────────────────────────────────────┐
│  Header (h-14): Logo, search?, user menu, mobile menu   │
├──────────────┬──────────────────────────────────────────┤
│              │                                          │
│  Sidebar     │  Main content (overflow-auto)             │
│  (w-64       │  - Breadcrumb (optional)                 │
│   full h)    │  - Page title + actions                  │
│              │  - Content area (cards, tables, forms)   │
│  - Nav items │  - Pagination at bottom when needed      │
│  - Collapse  │                                          │
│  on mobile   │                                          │
│              │                                          │
└──────────────┴──────────────────────────────────────────┘
```

### 2.2 Breakpoints
- **Mobile**: &lt; 640px — Sidebar as overlay/drawer; full-width content; stacked cards; bottom nav or hamburger.
- **Tablet**: 640px–1024px — Sidebar collapsible or fixed narrow; tables can scroll horizontally.
- **Desktop**: ≥ 1024px — Sidebar fixed 16rem; content max-width optional (e.g. 7xl).

### 2.3 Sidebar (Desktop)
- Width: `w-64` (256px).
- Background: `bg-slate-900`, text `text-slate-300`.
- Logo at top: small logo + “RMS”.
- Nav: list of links with icon + label; active state `bg-slate-800 text-white` or `border-l-4 border-indigo-500`.
- Sections: “Management” (Buildings, Units, Tenants), “Billing” (Invoices, Payments), “Reports”, “Dashboard”, “Settings”.
- Footer: app version or user name.

### 2.4 Sidebar (Mobile)
- Hidden by default; toggle via hamburger in header.
- Full-screen or left drawer (e.g. `w-72`), overlay behind.
- Close on route change or outside click.

### 2.5 Header
- Height: `h-14`.
- Left: Hamburger (mobile) + logo/text “RMS”.
- Right: Search (optional global search), notifications (optional), user avatar + dropdown (Logout, Profile).

---

## 3. Reusable Components

### 3.1 Buttons
- **Primary**: `bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2`.
- **Secondary**: `bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg px-4 py-2`.
- **Danger**: `bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-2`.
- **Ghost**: `text-slate-600 hover:bg-slate-100 rounded-lg px-4 py-2`.
- Sizes: `sm` (py-1.5 text-sm), `lg` (py-3 text-base). Full-width on mobile when needed: `w-full sm:w-auto`.

### 3.2 Inputs
- Wrapper: label (block text-sm font-medium text-slate-700), input (w-full rounded-lg border border-slate-300 px-3 py-2), error text (text-red-600 text-sm).
- Focus: `ring-2 ring-indigo-500 border-indigo-500`.
- Disabled: `bg-slate-50 text-slate-500`.

### 3.3 Select
- Same wrapper as input; native `<select>` or custom dropdown with Tailwind.
- Options styled for readability.

### 3.4 Card
- `bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-6`.
- Optional card header: title + action button; border-b if needed.

### 3.5 Badge
- Status: **Paid** `bg-emerald-100 text-emerald-800`, **Partial** `bg-amber-100 text-amber-800`, **Unpaid** `bg-red-100 text-red-800`.
- **Active/Inactive**, **Available/Rented**: similar semantic colors.
- Size: `text-xs px-2 py-0.5 rounded-full`.

### 3.6 Modal
- Overlay: `fixed inset-0 bg-slate-900/50 z-40 flex items-center justify-center p-4`.
- Box: `bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-auto`.
- Header: title + close button; footer: Cancel + primary action.
- Focus trap and Escape to close.

### 3.7 Confirm Dialog
- Same overlay; small box: message + “Cancel” + “Delete” (danger button).
- Used for: delete building, unit, tenant, etc.

### 3.8 Table
- Wrapper: `overflow-x-auto` for mobile.
- Table: `min-w-full divide-y divide-slate-200`.
- Th: `px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider bg-slate-50`.
- Td: `px-4 py-3 text-slate-700`.
- Row hover: `hover:bg-slate-50`.
- Empty state: centered message “No data found”.

### 3.9 Pagination
- Wrapper: `flex items-center justify-between px-4 py-3 border-t border-slate-200`.
- Info: “Showing X–Y of Z”.
- Buttons: Prev / Next; optional page numbers on larger screens.
- Disabled state for first/last page.

### 3.10 Search & Filter Bar
- Horizontal flex; wrap on mobile.
- Search input: `rounded-lg border pl-10` (search icon inside).
- Filters: Select(s) for building, unit, tenant, date range, status.
- “Clear” and “Apply” or auto-apply on change.
- “Export” button when applicable (reports).

### 3.11 Toast / Notification
- Position: top-right or bottom-right.
- Success: green border/icon; Error: red; Warning: amber.
- Auto-dismiss after 3–5s; optional close button.

---

## 4. Page-by-Page Layouts

### 4.1 Login
- Full-screen centered card (max-w-md).
- Logo + “Rental Management System”.
- Email, Password, “Remember me”, “Login”.
- No sidebar/header; simple background (e.g. slate-100 or gradient).

### 4.2 Dashboard
- Top: KPI cards in grid (2 cols mobile, 4 cols desktop): Buildings, Units, Rented, Available, Rent This Month, Collected, Outstanding, Advance Due.
- Defaulter list: small table or list (tenant name, amount, link to tenant/invoice).
- Recent payments: table or list with date, tenant, amount, type.
- Charts row: Monthly collection trend (line/bar), Due trend, Occupancy rate (donut or bar).
- All in cards with clear headings.

### 4.3 Buildings List
- Page title: “Buildings” + “Add Building” button.
- Search + filter (type, status).
- Table: Name, Type, Address, Status, Actions (View/Edit, Delete with confirm).
- Pagination.
- Mobile: card list instead of table (each building one card with key info + actions).

### 4.4 Building Create/Edit
- Modal or full-page form: Name, Type (dropdown), Address, Location, Image (upload), Description, Status.
- Buttons: Cancel, Save.
- Image preview after upload.

### 4.5 Units List
- “Units” + “Add Unit”; filter by building, status.
- Table: Building, Name, Rent, Status, Actions.
- Mobile: card list.

### 4.6 Unit Create/Edit
- Form: Building (dropdown), Name, Rent, Advance Required, Gas/Water/Internet/Other defaults, Electricity type (fixed/meter), Status.
- Same modal or page pattern as building.

### 4.7 Tenants List
- “Tenants” + “Add Tenant”; filter by building, unit, status.
- Table: Name, Building, Unit, Rent Start, Status, Outstanding (computed), Actions.
- Mobile: card list with key info.

### 4.8 Tenant Create (Multi-step)
- **Step 1**: Personal — Name, Profession, Work location, Family members, Photo(s) upload.
- **Step 2**: Rental — Building, Unit, Advance required, Rent start, Agreement start/end, Note.
- **Step 3**: Preview — Full summary; “Back” to edit, “Create” to submit.
- Progress indicator (1–2–3) at top.

### 4.9 Tenant View/Detail
- Card: Personal info, rental info, agreement dates, status.
- Advance: “Advance paid” / “Advance due” (computed).
- “Total outstanding” (computed).
- Tabs or sections: Invoice history (table with month, total, paid, due, status), Payment history (table with date, type, amount, invoice ref).
- Actions: Edit tenant, Add payment (opens payment modal).

### 4.10 Invoices List
- “Invoices” + “Generate Invoice” button.
- Filters: Month, Building, Unit, Tenant, Status (Paid/Partial/Unpaid).
- Table: Month, Tenant, Unit, Total, Paid, Due, Status, Actions (View, Edit, Add payment).
- Pagination.
- Mobile: card list.

### 4.11 Invoice Generate
- Form: Month (picker), Building (optional filter), then list of tenants/units to generate for, or “Generate for all due”.
- Summary before submit; then redirect to list or success message.

### 4.12 Invoice Detail
- Header: Invoice #, Month, Tenant name, Unit.
- Bill breakdown: Rent, Gas, Water, Electricity, Internet, Other, Total.
- “Current due” (computed).
- “Total outstanding” for tenant (computed).
- Payments table: Date, Amount, Method, Type; “Add payment” button.
- Actions: Edit invoice, Print/PDF, Back to list.

### 4.13 Payment Modal (used in Invoice & Tenant)
- Fields: Payment type (Rent / Advance / Other), Invoice (if rent — dropdown or pre-filled), Amount, Payment method, Payment date, Note.
- For rent: validate amount ≤ invoice due; show invoice due.
- Submit → close modal, refresh invoice/tenant data.

### 4.14 Reports
- Default: current month summary.
- Filters: Date range, Building, Unit, Tenant, Payment status.
- Summary cards: Total collected, Total due, Advance due, etc.
- Table or list: detailed rows (e.g. by tenant/invoice).
- “Monthly income” chart, “Occupancy rate” if applicable.
- Buttons: Export to Excel, Export to PDF.

### 4.15 Settings
- Sections in cards or tabs: Agreement template (textarea with hint for {{tenant_name}}, etc.), Invoice template, Default bill settings, Late fee settings, SMS message templates.
- Save per section or “Save all”.
- Preview option for agreement/invoice if possible.

---

## 5. Mobile-Specific Behavior

- **Touch**: Buttons and links min 44px height where possible.
- **Tables**: Horizontal scroll or switch to card layout for list pages.
- **Modals**: Full-screen on very small screens or max-h with scroll.
- **Sidebar**: Overlay drawer; tap outside or “Close” to dismiss.
- **Forms**: Single column; no multi-column layout on small screens.
- **Charts**: Responsive container; legend below or simplified on mobile.

---

## 6. Accessibility & UX

- Focus visible (ring) on all interactive elements.
- Labels for every form field; aria-labels for icon buttons.
- Confirm dialogs for destructive actions.
- Loading: skeleton or spinner for tables and forms; disabled buttons during submit.
- Error messages inline and/or toast; success toast after create/update/delete.

---

## 7. File → Component Mapping (Frontend)

| Component | File | Notes |
|-----------|------|--------|
| MainLayout | layout/MainLayout.jsx | Sidebar + header + outlet |
| Sidebar | layout/Sidebar.jsx | Nav links, collapse on mobile |
| Header | layout/Header.jsx | Logo, user menu, hamburger |
| Button | ui/Button.jsx | Variants: primary, secondary, danger, ghost |
| Input | ui/Input.jsx | Label, error, optional icon |
| Select | ui/Select.jsx | |
| Card | ui/Card.jsx | Optional title, children |
| Badge | ui/Badge.jsx | Status-based colors |
| Modal | ui/Modal.jsx | Title, footer, close |
| ConfirmDialog | ui/ConfirmDialog.jsx | Message, Cancel, Confirm |
| DataTable | ui/DataTable.jsx | Columns, data, pagination, empty state |
| Pagination | ui/Pagination.jsx | |
| SearchFilter | ui/SearchFilter.jsx | Search + filter dropdowns |
| Login | pages/Login.jsx | |
| Dashboard | pages/Dashboard.jsx | KPIs, charts, lists |
| BuildingList | pages/buildings/BuildingList.jsx | |
| BuildingForm | components/forms/BuildingForm.jsx | Create/Edit modal or page |
| UnitList, UnitForm | pages/units/*, forms/UnitForm.jsx | |
| TenantList | pages/tenants/TenantList.jsx | |
| TenantForm (steps) | components/forms/TenantForm.jsx | |
| TenantView | pages/tenants/TenantView.jsx | |
| InvoiceList, InvoiceDetail | pages/invoices/* | |
| PaymentModal | components/forms/PaymentModal.jsx | |
| ReportPage | pages/reports/ReportPage.jsx | |
| SettingsPage | pages/settings/SettingsPage.jsx | |

---

This document is the single source of truth for the RMS UI. Implementation will follow these layouts and components with Tailwind CSS and mobile-first breakpoints.
