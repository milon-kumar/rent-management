<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Tenant;
use Illuminate\Support\Facades\DB;

class InvoiceService
{
    public function getInvoiceDue(Invoice $invoice): float
    {
        $paid = $invoice->payments()->where('type', 'rent')->sum('amount');
        return max(0, (float) $invoice->total_amount - $paid);
    }

    public function getInvoiceStatus(Invoice $invoice): string
    {
        $paid = (float) $invoice->payments()->where('type', 'rent')->sum('amount');
        $total = (float) $invoice->total_amount;
        if ($paid <= 0) {
            return 'unpaid';
        }
        if ($paid >= $total) {
            return 'paid';
        }
        return 'partial';
    }

    public function getTotalOutstandingForTenant(Tenant $tenant): float
    {
        $totalInvoiced = (float) $tenant->invoices()->sum('total_amount');
        $totalRentPaid = (float) $tenant->payments()->where('type', 'rent')->sum('amount');
        return max(0, $totalInvoiced - $totalRentPaid);
    }

    public function getAdvanceDueForTenant(Tenant $tenant): float
    {
        $advancePaid = $this->getAdvancePaidForTenant($tenant);
        return max(0, (float) $tenant->advance_required - $advancePaid);
    }

    public function getAdvancePaidForTenant(Tenant $tenant): float
    {
        return (float) $tenant->payments()->where('type', 'advance')->sum('amount');
    }

    public function getTenantFinancialSummary(Tenant $tenant): array
    {
        $currentMonth = now()->format('Y-m');
        $allInvoices = $tenant->invoices()->get();

        $currentInvoice = $allInvoices->where('month', $currentMonth)->first();
        $currentTotal = $currentInvoice ? (float) $currentInvoice->total_amount : 0;
        $currentPaid = $currentInvoice ? (float) $currentInvoice->payments()->where('type', 'rent')->sum('amount') : 0;
        $currentDue = max(0, $currentTotal - $currentPaid);

        $previousTotal = (float) $allInvoices->where('month', '<', $currentMonth)->sum('total_amount');
        $previousPaid = (float) $tenant->payments()
            ->where('type', 'rent')
            ->whereHas('invoice', fn($q) => $q->where('month', '<', $currentMonth))
            ->sum('amount');
        $previousDue = max(0, $previousTotal - $previousPaid);

        $breakdown = [];
        foreach ($allInvoices as $inv) {
            $paid = (float) $inv->payments()->where('type', 'rent')->sum('amount');
            $due = max(0, (float) $inv->total_amount - $paid);
            if ($due > 0) {
                $breakdown[] = [
                    'month' => $inv->month,
                    'total' => (float) $inv->total_amount,
                    'paid' => $paid,
                    'due' => $due,
                ];
            }
        }

        return [
            'current_month' => [
                'total' => $currentTotal,
                'paid' => $currentPaid,
                'due' => $currentDue,
            ],
            'previous_due' => $previousDue,
            'advance_due' => $this->getAdvanceDueForTenant($tenant),
            'total_due' => $currentDue + $previousDue + $this->getAdvanceDueForTenant($tenant),
            'due_breakdown' => $breakdown,
        ];
    }

    public function ensureNoDuplicateInvoice(int $tenantId, string $month): void
    {
        if (Invoice::where('tenant_id', $tenantId)->where('month', $month)->exists()) {
            throw new \InvalidArgumentException("Invoice already exists for this tenant for month {$month}.");
        }
    }

    public function syncInvoices(Tenant $tenant): void
    {
        $startDate = \Carbon\Carbon::parse($tenant->rent_start_date)->startOfMonth();
        $endDate = now()->startOfMonth();

        while ($startDate->lte($endDate)) {
            $month = $startDate->format('Y-m');

            if (!Invoice::where('tenant_id', $tenant->id)->where('month', $month)->exists()) {
                $this->createInvoiceForMonth($tenant, $month);
            }

            $startDate->addMonth();
        }
    }

    public function createInvoiceForMonth(Tenant $tenant, string $month): Invoice
    {
        $unit = $tenant->unit;

        return Invoice::create([
            'tenant_id' => $tenant->id,
            'building_id' => $tenant->building_id,
            'unit_id' => $tenant->unit_id,
            'month' => $month,
            'rent_amount' => $unit->rent_amount,
            'gas' => $unit->gas_default,
            'water' => $unit->water_default,
            'electricity' => $unit->electricity_type === 'fixed' ? $unit->other_default : 0,
            'internet' => $unit->internet_default,
            'other' => $unit->other_default,
            'total_amount' => (float) $unit->rent_amount + (float) $unit->gas_default + (float) $unit->water_default + (float) $unit->internet_default + (float) $unit->other_default,
        ]);
    }

    public function createInitialInvoice(Tenant $tenant): Invoice
    {
        $month = \Carbon\Carbon::parse($tenant->rent_start_date)->format('Y-m');
        return $this->createInvoiceForMonth($tenant, $month);
    }
}
