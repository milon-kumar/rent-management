<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CollectionsController extends Controller
{
    public function __construct(
        protected InvoiceService $invoiceService
    ) {}

    /**
     * List tenants who have any money due (advance and/or rent outstanding).
     * Used by admin to see who to collect from and how much.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Tenant::query()
            ->with(['building:id,name', 'unit:id,name,building_id'])
            ->orderBy('name');

        if ($request->filled('building_id')) {
            $query->where('building_id', $request->building_id);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $term = '%' . $request->search . '%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', $term)
                    ->orWhere('phone1', 'like', $term)
                    ->orWhere('nid_number', 'like', $term);
            });
        }

        $tenants = $query->get();

        $rows = $tenants->map(function (Tenant $tenant) {
            $advanceDue = $this->invoiceService->getAdvanceDueForTenant($tenant);
            $totalOutstanding = $this->invoiceService->getTotalOutstandingForTenant($tenant);
            $totalDue = $advanceDue + $totalOutstanding;
            $lastPayment = $tenant->payments()->orderByDesc('payment_date')->first();

            return [
                'id' => $tenant->id,
                'name' => $tenant->name,
                'status' => $tenant->status,
                'building' => $tenant->building ? ['id' => $tenant->building->id, 'name' => $tenant->building->name] : null,
                'unit' => $tenant->unit ? ['id' => $tenant->unit->id, 'name' => $tenant->unit->name] : null,
                'advance_due' => round($advanceDue, 2),
                'total_outstanding' => round($totalOutstanding, 2),
                'total_due' => round($totalDue, 2),
                'last_payment_date' => $lastPayment?->payment_date?->format('Y-m-d'),
            ];
        })
            ->filter(fn (array $row) => $row['total_due'] > 0)
            ->values();

        // Sort by total_due descending so highest dues appear first
        $rows = $rows->sortByDesc('total_due')->values();

        return response()->json([
            'data' => $rows,
            'summary' => [
                'total_tenants_with_due' => $rows->count(),
                'total_advance_due' => round($rows->sum('advance_due'), 2),
                'total_rent_outstanding' => round($rows->sum('total_outstanding'), 2),
                'grand_total_due' => round($rows->sum('total_due'), 2),
            ],
        ]);
    }
}
