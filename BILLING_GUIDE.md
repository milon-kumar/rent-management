# Billing guide: Advance & monthly rent

This guide explains how advance and monthly bills work in the Rental Management System, including multiple installments and how to see what is paid and what is left.

---

## 1. Advance (security deposit)

- **What it is:** A one-time advance amount per tenant (e.g. 2 months’ rent), stored in the tenant record.
- **Multiple installments:** The tenant can pay the advance in **several installments**. Each payment is recorded with type **“Advance”** (no invoice/month is selected).
- **How much is left:**  
  **Advance due = Advance required − total of all advance payments** for that tenant.  
  The system computes this; there is no “previous due” field. You see advance due on the tenant view and in reports.

---

## 2. Monthly bill (rent + utilities)

- **One invoice per month:** For each tenant, each month has **one invoice** (rent + gas, water, electricity, internet, other).
- **Multiple installments per month:** The tenant can pay that month’s bill in **several installments**. Each payment is recorded with type **“Rent”** and you **choose the month (invoice)** the payment is for.
- **How much is paid for a month:**  
  **Paid (for that month) = sum of all rent payments** linked to that invoice.  
  **Due (for that month) = Total amount of that invoice − Paid.**
- **Status per month:** The system marks each invoice as:
  - **Paid** – Paid ≥ Total  
  - **Partial** – Paid &gt; 0 but &lt; Total  
  - **Unpaid** – Paid = 0  

---

## 3. Which month is paid / not paid

- **Tenant view:** The “Monthly bills (invoice history)” table lists every month (invoice) with:
  - **Month** – e.g. Feb 2025  
  - **Total** – invoice total  
  - **Paid** – amount paid for that month  
  - **Due** – amount left for that month  
  - **Status** – Paid / Partial / Unpaid  
- **Invoice detail:** Open a specific month (invoice) to see the full breakdown and all payments for that month.

So you can see at a glance:
- Which months are fully paid, partially paid, or unpaid.
- How much is left for each month (Due column).

---

## 4. Total amount left (outstanding)

- **Total outstanding** = Sum of all invoice totals (for that tenant) − Sum of all **rent** payments (for that tenant).  
  Advance payments are **not** included in this; they reduce “Advance due” only.
- You see **Total outstanding** on the tenant view and on each invoice (tenant-wide outstanding).  
- **Advance due** is shown separately (e.g. on tenant view / reports).

So:
- **Advance due** = how much advance is still to be paid.
- **Total outstanding** = how much rent (monthly bills) is still to be paid across all months.

---

## 5. How to record payments

1. **Advance (any installment)**  
   - Go to **Tenants → [Tenant] → Add payment**.  
   - Type: **Advance**.  
   - Enter amount, method, date.  
   - No month/invoice is chosen.

2. **Rent (monthly bill – full or partial)**  
   - From **Tenant view** or **Invoice detail** (that month): click **Add payment**.  
   - Type: **Rent**.  
   - **For month (invoice):** select the month this payment is for (only months with due &gt; 0 are listed when adding from tenant).  
   - Enter amount, method, date.  
   - You can add multiple payments for the same month until the month is fully paid.

After each payment, the system updates:
- For **Advance:** advance due.  
- For **Rent:** that month’s Paid/Due and status, and the tenant’s total outstanding.

---

## 6. Collections (admin)

To **collect all remaining money** from tenants in one place:

- Go to **Collections** in the sidebar (or **/collections**).
- You see only tenants who have **any money due** (advance and/or rent).
- Summary at the top: how many tenants, total advance due, total rent outstanding, **grand total due**.
- Table: each row is a tenant with Advance due, Rent outstanding, **Total due**, and **Last payment** date.
- Use **View** to open the tenant and see monthly breakdown; use **Add payment** to record a payment (advance or rent for a chosen month). After recording, the list updates.

You can filter by **Building** to focus on one building when going door-to-door.

---

## 7. Summary

| Question | Answer |
|----------|--------|
| Can advance be paid in several installments? | Yes. Record each as type “Advance”. |
| Can one month’s bill be paid in several installments? | Yes. Record each as type “Rent” and choose that month’s invoice. |
| How do I see which month is paid/unpaid? | Tenant view → “Monthly bills” table: Paid, Due, Status per month. |
| How much money is left overall? | **Advance due** (advance left) and **Total outstanding** (rent left across all months). |
| Where does admin go to collect? | **Collections** page: lists tenants with dues and grand total; Add payment or View from there. |

All dues are **computed** from invoices and payments; there is no separate “previous due” field to maintain.
