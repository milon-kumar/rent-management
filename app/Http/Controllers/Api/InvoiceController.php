<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Tenant;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InvoiceController extends Controller
{
    public function __construct(
        protected InvoiceService $invoiceService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Invoice::query()->with(['tenant:id,name', 'unit:id,name', 'building:id,name']);
        if ($request->filled('month')) {
            $query->where('month', $request->month);
        }
        if ($request->filled('building_id')) {
            $query->where('building_id', $request->building_id);
        }
        if ($request->filled('unit_id')) {
            $query->where('unit_id', $request->unit_id);
        }
        if ($request->filled('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        if ($request->filled('search')) {
            $term = '%' . $request->search . '%';
            $query->whereHas('tenant', function ($q) use ($term) {
                $q->where('name', 'like', $term)->orWhere('phone1', 'like', $term);
            });
        }
        if ($request->filled('status')) {
            $status = $request->status;
            $query->whereIn('id', Invoice::all()->filter(function (Invoice $inv) use ($status) {
                return $this->invoiceService->getInvoiceStatus($inv) === $status;
            })->pluck('id'));
        }
        $invoices = $query->orderByDesc('month')->paginate($request->get('per_page', 15));
        $invoices->getCollection()->transform(function (Invoice $inv) {
            $inv->due = $this->invoiceService->getInvoiceDue($inv);
            $inv->status = $this->invoiceService->getInvoiceStatus($inv);
            $inv->paid = (float) $inv->payments()->where('type', 'rent')->sum('amount');
            return $inv;
        });
        return response()->json($invoices);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'month' => 'required|string|size:7|date_format:Y-m',
            'rent_amount' => 'required|numeric|min:0',
            'gas' => 'nullable|numeric|min:0',
            'water' => 'nullable|numeric|min:0',
            'electricity' => 'nullable|numeric|min:0',
            'internet' => 'nullable|numeric|min:0',
            'other' => 'nullable|numeric|min:0',
        ]);
        $this->invoiceService->ensureNoDuplicateInvoice($data['tenant_id'], $data['month']);
        $tenant = Tenant::with('unit')->findOrFail($data['tenant_id']);
        $data['building_id'] = $tenant->building_id;
        $data['unit_id'] = $tenant->unit_id;
        $data['total_amount'] = (float) ($data['rent_amount'] ?? 0) + (float) ($data['gas'] ?? 0) + (float) ($data['water'] ?? 0) + (float) ($data['electricity'] ?? 0) + (float) ($data['internet'] ?? 0) + (float) ($data['other'] ?? 0);
        $invoice = Invoice::create($data);
        return response()->json($invoice->load(['tenant', 'unit', 'building']), 201);
    }

    public function generate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'month' => 'required|string|size:7|date_format:Y-m',
            'building_id' => 'nullable|exists:buildings,id',
            'tenant_ids' => 'nullable|array',
            'tenant_ids.*' => 'exists:tenants,id',
        ]);
        $tenants = Tenant::where('status', 'active');
        if (! empty($data['building_id'])) {
            $tenants->where('building_id', $data['building_id']);
        }
        if (! empty($data['tenant_ids'])) {
            $tenants->whereIn('id', $data['tenant_ids']);
        }
        $tenants = $tenants->with('unit')->get();
        $created = 0;
        $skipped = 0;
        DB::transaction(function () use ($tenants, $data, &$created, &$skipped) {
            foreach ($tenants as $tenant) {
                try {
                    $this->invoiceService->ensureNoDuplicateInvoice($tenant->id, $data['month']);
                } catch (\InvalidArgumentException $e) {
                    $skipped++;
                    continue;
                }
                Invoice::create([
                    'tenant_id' => $tenant->id,
                    'building_id' => $tenant->building_id,
                    'unit_id' => $tenant->unit_id,
                    'month' => $data['month'],
                    'rent_amount' => $tenant->unit->rent_amount,
                    'gas' => $tenant->unit->gas_default,
                    'water' => $tenant->unit->water_default,
                    'electricity' => $tenant->unit->electricity_type === 'fixed' ? $tenant->unit->other_default : 0,
                    'internet' => $tenant->unit->internet_default,
                    'other' => $tenant->unit->other_default,
                    'total_amount' => (float) $tenant->unit->rent_amount + (float) $tenant->unit->gas_default + (float) $tenant->unit->water_default + (float) $tenant->unit->internet_default + (float) $tenant->unit->other_default,
                ]);
                $created++;
            }
        });
        return response()->json(['created' => $created, 'skipped' => $skipped]);
    }

    public function show(Invoice $invoice): JsonResponse
    {
        $invoice->load(['tenant', 'unit', 'building', 'payments']);
        $invoice->due = $this->invoiceService->getInvoiceDue($invoice);
        $invoice->status = $this->invoiceService->getInvoiceStatus($invoice);
        $invoice->total_outstanding = $this->invoiceService->getTotalOutstandingForTenant($invoice->tenant);
        return response()->json($invoice);
    }

    public function update(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate([
            'rent_amount' => 'sometimes|numeric|min:0',
            'gas' => 'nullable|numeric|min:0',
            'water' => 'nullable|numeric|min:0',
            'electricity' => 'nullable|numeric|min:0',
            'internet' => 'nullable|numeric|min:0',
            'other' => 'nullable|numeric|min:0',
        ]);
        $total = (float) ($data['rent_amount'] ?? $invoice->rent_amount) + (float) ($data['gas'] ?? $invoice->gas) + (float) ($data['water'] ?? $invoice->water) + (float) ($data['electricity'] ?? $invoice->electricity) + (float) ($data['internet'] ?? $invoice->internet) + (float) ($data['other'] ?? $invoice->other);
        $data['total_amount'] = $total;
        $invoice->update($data);
        return response()->json($invoice->fresh()->load(['tenant', 'unit', 'building']));
    }

    public function destroy(Invoice $invoice): JsonResponse
    {
        $invoice->delete();
        return response()->json(null, 204);
    }

    public function payments(Invoice $invoice): JsonResponse
    {
        return response()->json($invoice->payments()->orderByDesc('payment_date')->get());
    }
}
