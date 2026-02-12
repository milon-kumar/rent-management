<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Tenant;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function __construct(
        protected InvoiceService $invoiceService
    ) {}

    public function addPayment(Tenant $tenant, array $data): Payment
    {
        return DB::transaction(function () use ($tenant, $data) {
            if (($data['type'] ?? '') === 'rent' && ! empty($data['invoice_id'])) {
                $invoice = Invoice::findOrFail($data['invoice_id']);
                $due = $this->invoiceService->getInvoiceDue($invoice);
                if (($data['amount'] ?? 0) > $due) {
                    throw new \InvalidArgumentException('Payment amount cannot exceed invoice due amount.');
                }
            }
            $payment = $tenant->payments()->create($data);
            return $payment->load('invoice');
        });
    }
}
