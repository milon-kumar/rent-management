<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Building;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Tenant;
use App\Models\Unit;
use App\Services\InvoiceService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $invoiceService = app(InvoiceService::class);
        $buildingId = $request->filled('building_id') ? (int) $request->building_id : null;
        $monthStart = now()->startOfMonth()->toDateString();
        $monthEnd = now()->endOfMonth()->toDateString();
        $currentMonth = now()->format('Y-m');

        $buildings = Building::orderBy('name')->get(['id', 'name']);

        $unitQuery = Unit::query();
        $tenantQuery = Tenant::query();
        $invoiceQuery = Invoice::query();

        if ($buildingId) {
            $unitQuery->where('building_id', $buildingId);
            $tenantQuery->where('building_id', $buildingId);
            $invoiceQuery->where('building_id', $buildingId);
        }

        $totalBuildings = $buildingId ? 1 : Building::count();
        $totalUnits = $unitQuery->count();
        $rentedUnits = (clone $unitQuery)->where('status', 'rented')->count();
        $availableUnits = (clone $unitQuery)->where('status', 'available')->count();
        $maintenanceUnits = (clone $unitQuery)->where('status', 'maintenance')->count();
        $reservedUnits = (clone $unitQuery)->where('status', 'reserved')->count();

        $rentThisMonth = (float) (clone $invoiceQuery)->where('month', $currentMonth)->sum('total_amount');
        $collectedThisMonth = (float) Payment::where('type', 'rent')
            ->whereBetween('payment_date', [$monthStart, $monthEnd])
            ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
            ->sum('amount');

        $invoicesForOutstanding = $buildingId
            ? Invoice::where('building_id', $buildingId)->get()
            : Invoice::all();
        $totalOutstanding = (float) $invoicesForOutstanding->sum(fn ($inv) => $invoiceService->getInvoiceDue($inv));

        $tenantsForAdvance = (clone $tenantQuery)->where('status', 'active')->get();
        $totalAdvanceDue = (float) $tenantsForAdvance->sum(fn ($t) => $invoiceService->getAdvanceDueForTenant($t));

        $activeTenants = (clone $tenantQuery)->where('status', 'active')->with('invoices')->get();
        $defaulters = [];
        foreach ($activeTenants as $tenant) {
            $out = $invoiceService->getTotalOutstandingForTenant($tenant);
            if ($out > 0) {
                $defaulters[] = [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'building_name' => $tenant->building?->name,
                    'unit_name' => $tenant->unit?->name,
                    'outstanding' => round($out, 2),
                ];
            }
        }
        usort($defaulters, fn ($a, $b) => $b['outstanding'] <=> $a['outstanding']);

        $recentPayments = Payment::with(['tenant:id,name,building_id', 'tenant.building:id,name', 'invoice:id,month'])
            ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
            ->orderByDesc('payment_date')
            ->limit(12)
            ->get();

        $occupancyRate = $totalUnits > 0 ? round(($rentedUnits / $totalUnits) * 100, 1) : 0;
        $collectionRate = $rentThisMonth > 0 ? round(($collectedThisMonth / $rentThisMonth) * 100, 1) : 100;

        $monthlyTrend = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $month = $date->format('Y-m');
            $mStart = $date->copy()->startOfMonth()->toDateString();
            $mEnd = $date->copy()->endOfMonth()->toDateString();
            $rent = (float) Invoice::when($buildingId, fn ($q) => $q->where('building_id', $buildingId))
                ->where('month', $month)->sum('total_amount');
            $collected = (float) Payment::where('type', 'rent')
                ->whereBetween('payment_date', [$mStart, $mEnd])
                ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
                ->sum('amount');
            $collectionRateMonth = $rent > 0 ? round(($collected / $rent) * 100, 1) : 100;
            $monthlyTrend[] = [
                'month' => $month,
                'label' => $date->format('M Y'),
                'rent' => round($rent, 2),
                'collected' => round($collected, 2),
                'collection_rate' => $collectionRateMonth,
            ];
        }

        $paymentMethodsQuery = Payment::query()
            ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
            ->selectRaw('payment_method, SUM(amount) as total, COUNT(*) as count')
            ->groupBy('payment_method');
        $payment_methods_breakdown = $paymentMethodsQuery->get()->map(fn ($r) => [
            'method' => $r->payment_method,
            'total' => round((float) $r->total, 2),
            'count' => (int) $r->count,
        ])->values()->all();

        $paymentTypesQuery = Payment::query()
            ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
            ->selectRaw('type, SUM(amount) as total, COUNT(*) as count')
            ->groupBy('type');
        $payment_types_breakdown = $paymentTypesQuery->get()->map(fn ($r) => [
            'type' => $r->type,
            'total' => round((float) $r->total, 2),
            'count' => (int) $r->count,
        ])->values()->all();

        $buildings_summary = [];
        if (! $buildingId) {
            foreach (Building::orderBy('name')->get() as $b) {
                $bUnits = Unit::where('building_id', $b->id);
                $bRented = (clone $bUnits)->where('status', 'rented')->count();
                $bTotalUnits = $bUnits->count();
                $bRentThisMonth = (float) Invoice::where('building_id', $b->id)->where('month', $currentMonth)->sum('total_amount');
                $bCollected = (float) Payment::where('type', 'rent')->whereBetween('payment_date', [$monthStart, $monthEnd])
                    ->whereHas('tenant', fn ($t) => $t->where('building_id', $b->id))->sum('amount');
                $bInvoices = Invoice::where('building_id', $b->id)->get();
                $bOutstanding = (float) $bInvoices->sum(fn ($inv) => $invoiceService->getInvoiceDue($inv));
                $bAdvanceDue = (float) Tenant::where('building_id', $b->id)->where('status', 'active')->get()->sum(fn ($t) => $invoiceService->getAdvanceDueForTenant($t));
                $buildings_summary[] = [
                    'id' => $b->id,
                    'name' => $b->name,
                    'units_count' => $bTotalUnits,
                    'rented_count' => $bRented,
                    'occupancy_rate' => $bTotalUnits > 0 ? round(($bRented / $bTotalUnits) * 100, 1) : 0,
                    'rent_this_month' => round($bRentThisMonth, 2),
                    'collected_this_month' => round($bCollected, 2),
                    'outstanding' => round($bOutstanding, 2),
                    'advance_due' => round($bAdvanceDue, 2),
                ];
            }
        }

        $invoiceStatusCounts = ['paid' => 0, 'partial' => 0, 'unpaid' => 0];
        $invoicesCurrentMonth = Invoice::when($buildingId, fn ($q) => $q->where('building_id', $buildingId))->where('month', $currentMonth)->get();
        foreach ($invoicesCurrentMonth as $inv) {
            $status = $invoiceService->getInvoiceStatus($inv);
            $invoiceStatusCounts[$status] = ($invoiceStatusCounts[$status] ?? 0) + 1;
        }
        $invoice_status_breakdown = $invoiceStatusCounts;

        $payments_by_month = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $mStart = $date->copy()->startOfMonth()->toDateString();
            $mEnd = $date->copy()->endOfMonth()->toDateString();
            $rentAmt = (float) Payment::where('type', 'rent')->whereBetween('payment_date', [$mStart, $mEnd])
                ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
                ->sum('amount');
            $advanceAmt = (float) Payment::where('type', 'advance')->whereBetween('payment_date', [$mStart, $mEnd])
                ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
                ->sum('amount');
            $otherAmt = (float) Payment::where('type', 'other')->whereBetween('payment_date', [$mStart, $mEnd])
                ->when($buildingId, fn ($q) => $q->whereHas('tenant', fn ($t) => $t->where('building_id', $buildingId)))
                ->sum('amount');
            $payments_by_month[] = [
                'month' => $date->format('Y-m'),
                'label' => $date->format('M Y'),
                'rent' => round($rentAmt, 2),
                'advance' => round($advanceAmt, 2),
                'other' => round($otherAmt, 2),
            ];
        }

        $totalTenants = (clone $tenantQuery)->count();
        $activeTenantsCount = (clone $tenantQuery)->where('status', 'active')->count();

        return response()->json([
            'building_id' => $buildingId,
            'buildings' => $buildings,
            'total_buildings' => $totalBuildings,
            'total_units' => $totalUnits,
            'rented_units' => $rentedUnits,
            'available_units' => $availableUnits,
            'maintenance_units' => $maintenanceUnits,
            'reserved_units' => $reservedUnits,
            'total_tenants' => $totalTenants,
            'active_tenants' => $activeTenantsCount,
            'rent_this_month' => round($rentThisMonth, 2),
            'collected_this_month' => round($collectedThisMonth, 2),
            'total_outstanding' => round($totalOutstanding, 2),
            'total_advance_due' => round($totalAdvanceDue, 2),
            'occupancy_rate' => $occupancyRate,
            'collection_rate' => $collectionRate,
            'defaulters' => $defaulters,
            'recent_payments' => $recentPayments,
            'monthly_trend' => $monthlyTrend,
            'payment_methods_breakdown' => $payment_methods_breakdown,
            'payment_types_breakdown' => $payment_types_breakdown,
            'buildings_summary' => $buildings_summary,
            'invoice_status_breakdown' => $invoice_status_breakdown,
            'payments_by_month' => $payments_by_month,
        ]);
    }
}
