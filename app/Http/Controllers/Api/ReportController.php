<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\InvoiceService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $from = $request->get('date_from', now()->startOfMonth()->toDateString());
        $to = $request->get('date_to', now()->endOfMonth()->toDateString());
        $buildingId = $request->building_id;
        $tenantId = $request->tenant_id;

        $paymentQuery = Payment::whereBetween('payment_date', [$from, $to]);
        if ($buildingId) {
            $paymentQuery->whereHas('tenant', fn ($q) => $q->where('building_id', $buildingId));
        }
        if ($tenantId) {
            $paymentQuery->where('tenant_id', $tenantId);
        }
        $totalCollected = (float) $paymentQuery->clone()->where('type', 'rent')->sum('amount');

        $invoiceQuery = Invoice::whereBetween('month', [$from, $to])->whereHas('tenant');
        if ($buildingId) {
            $invoiceQuery->where('building_id', $buildingId);
        }
        if ($tenantId) {
            $invoiceQuery->where('tenant_id', $tenantId);
        }
        $invoices = $invoiceQuery->with('payments')->get();
        $totalDue = $invoices->sum(fn (Invoice $inv) => app(InvoiceService::class)->getInvoiceDue($inv));
        $totalInvoiced = (float) $invoices->sum('total_amount');

        $advanceDue = 0;
        if ($tenantId) {
            $advanceDue = app(InvoiceService::class)->getAdvanceDueForTenant(\App\Models\Tenant::find($tenantId));
        } else {
            $advanceDue = \App\Models\Tenant::where('status', 'active')->get()->sum(fn ($t) => app(InvoiceService::class)->getAdvanceDueForTenant($t));
        }

        return response()->json([
            'date_from' => $from,
            'date_to' => $to,
            'total_collected' => $totalCollected,
            'total_due' => $totalDue,
            'total_invoiced' => $totalInvoiced,
            'advance_due' => $advanceDue,
        ]);
    }

    public function export(Request $request)
    {
        // Placeholder: return JSON; can add Excel export via Laravel Excel later
        return $this->index($request);
    }
}
