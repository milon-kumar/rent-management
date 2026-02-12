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
        $advancePaid = (float) $tenant->payments()->where('type', 'advance')->sum('amount');
        return max(0, (float) $tenant->advance_required - $advancePaid);
    }

    public function ensureNoDuplicateInvoice(int $tenantId, string $month): void
    {
        if (Invoice::where('tenant_id', $tenantId)->where('month', $month)->exists()) {
            throw new \InvalidArgumentException("Invoice already exists for this tenant for month {$month}.");
        }
    }
}
