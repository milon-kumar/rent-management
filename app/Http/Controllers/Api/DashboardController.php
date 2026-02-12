<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Building;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Unit;
use App\Services\InvoiceService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $invoiceService = app(InvoiceService::class);
        $monthStart = now()->startOfMonth()->toDateString();
        $monthEnd = now()->endOfMonth()->toDateString();
        $currentMonth = now()->format('Y-m');

        $totalBuildings = Building::count();
        $totalUnits = Unit::count();
        $rentedUnits = Unit::where('status', 'rented')->count();
        $availableUnits = Unit::where('status', 'available')->count();

        $rentThisMonth = (float) Invoice::where('month', $currentMonth)->sum('total_amount');
        $collectedThisMonth = (float) Payment::where('type', 'rent')->whereBetween('payment_date', [$monthStart, $monthEnd])->sum('amount');
        $totalOutstanding = (float) Invoice::all()->sum(fn ($inv) => $invoiceService->getInvoiceDue($inv));
        $totalAdvanceDue = \App\Models\Tenant::where('status', 'active')->get()->sum(fn ($t) => $invoiceService->getAdvanceDueForTenant($t));

        $defaulters = [];
        foreach (\App\Models\Tenant::where('status', 'active')->with('invoices')->get() as $tenant) {
            $out = $invoiceService->getTotalOutstandingForTenant($tenant);
            if ($out > 0) {
                $defaulters[] = ['id' => $tenant->id, 'name' => $tenant->name, 'outstanding' => $out];
            }
        }

        $recentPayments = Payment::with(['tenant:id,name', 'invoice:id,month'])
            ->orderByDesc('payment_date')
            ->limit(10)
            ->get();

        return response()->json([
            'total_buildings' => $totalBuildings,
            'total_units' => $totalUnits,
            'rented_units' => $rentedUnits,
            'available_units' => $availableUnits,
            'rent_this_month' => $rentThisMonth,
            'collected_this_month' => $collectedThisMonth,
            'total_outstanding' => $totalOutstanding,
            'total_advance_due' => $totalAdvanceDue,
            'defaulters' => $defaulters,
            'recent_payments' => $recentPayments,
        ]);
    }
}
