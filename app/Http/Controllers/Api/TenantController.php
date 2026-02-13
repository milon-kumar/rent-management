<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Tenant;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class TenantController extends Controller
{
    public function __construct(
        protected InvoiceService $invoiceService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Tenant::query()->with(['building:id,name', 'unit:id,name,building_id,rent_amount']);
        if ($request->filled('building_id')) {
            $query->where('building_id', $request->building_id);
        }
        if ($request->filled('unit_id')) {
            $query->where('unit_id', $request->unit_id);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $term = '%' . $request->search . '%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', $term)
                    ->orWhere('phone1', 'like', $term)
                    ->orWhere('phone2', 'like', $term)
                    ->orWhere('nid_number', 'like', $term);
            });
        }
        if ($request->filled('relation_status')) {
            $query->where('relation_status', $request->relation_status);
        }
        $tenants = $query->orderBy('name')->paginate($request->get('per_page', 15));
        $tenants->getCollection()->transform(function (Tenant $t) {
            $this->invoiceService->syncInvoices($t);
            $t->advance_paid = $this->invoiceService->getAdvancePaidForTenant($t);
            $t->advance_due = $this->invoiceService->getAdvanceDueForTenant($t);
            $t->financial_summary = $this->invoiceService->getTenantFinancialSummary($t);
            return $t;
        });
        return response()->json($tenants);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'building_id' => 'required|exists:buildings,id',
            'unit_id' => 'required|exists:units,id',
            'name' => 'required|string|max:255',
            'nid_number' => 'required|string|max:100',
            'phone1' => 'required|string|max:20|regex:/^[0-9+\-\s]+$/',
            'phone2' => 'nullable|string|max:20|regex:/^[0-9+\-\s]*$/',
            'profession' => 'nullable|string|max:255',
            'work_location' => 'nullable|string|max:255',
            'family_members' => 'required|integer|min:0',
            'advance_required' => 'required|numeric|min:0',
            'rent_start_date' => 'required|date',
            'agreement_start' => 'required|date',
            'agreement_end' => 'required|date|after_or_equal:agreement_start',
            'status' => 'required|in:active,left,notice,blacklisted',
            'relation_status' => 'required|in:owner,tenant,family_member,other',
            'agreement_accepted' => 'required|accepted',
            'note' => 'nullable|string',
        ]);
        $data['agreement_accepted_at'] = now();
        $tenant = DB::transaction(function () use ($data, $request) {
            $unit = \App\Models\Unit::findOrFail($data['unit_id']);
            if ($unit->status !== 'available') {
                throw new \RuntimeException("This unit is already {$unit->status}.");
            }

            $request->validate(['nid_image' => 'required|image|max:5120']);
            $tenant = Tenant::create($data);

            // Update unit status
            $unit->update(['status' => 'rented']);

            // Create initial invoice
            $this->invoiceService->createInitialInvoice($tenant);

            $nidPath = $request->file('nid_image')->store('tenants/' . $tenant->id, 'public');
            $tenant->update(['nid_image' => $nidPath]);
            if ($request->hasFile('photos')) {
                foreach ($request->file('photos') as $file) {
                    $path = $file->store('tenants/' . $tenant->id, 'public');
                    $tenant->photos()->create(['path' => $path]);
                }
            }
            return $tenant;
        });
        return response()->json($tenant->load(['building', 'unit', 'photos']), 201);
    }

    public function show(Tenant $tenant): JsonResponse
    {
        $this->invoiceService->syncInvoices($tenant);
        $tenant->load(['building', 'unit', 'photos', 'invoices' => fn($q) => $q->orderByDesc('month'), 'payments']);
        $tenant->advance_paid = $this->invoiceService->getAdvancePaidForTenant($tenant);
        $tenant->advance_due = $this->invoiceService->getAdvanceDueForTenant($tenant);
        $tenant->financial_summary = $this->invoiceService->getTenantFinancialSummary($tenant);

        // Enhance invoices with status and payment math
        $tenant->invoices->transform(function ($inv) {
            $inv->paid = (float) $inv->payments()->where('type', 'rent')->sum('amount');
            $inv->due = $this->invoiceService->getInvoiceDue($inv);
            $inv->status = $this->invoiceService->getInvoiceStatus($inv);
            return $inv;
        });

        // Enhance payments with math context
        $tenant->load(['payments' => fn($q) => $q->with('invoice')->orderByDesc('payment_date')]);
        $tenant->payments->transform(function ($p) use ($tenant) {
            if ($p->type === 'rent' && $p->invoice) {
                // Calculation: Sum of payments for THIS invoice BEFORE this payment
                $prevPayments = Payment::where('invoice_id', $p->invoice_id)
                    ->where('id', '<', $p->id)
                    ->sum('amount');
                $p->math = [
                    'total' => (float) $p->invoice->total_amount,
                    'paid_before' => (float) $prevPayments,
                    'this_payment' => (float) $p->amount,
                    'remaining' => max(0, (float) $p->invoice->total_amount - $prevPayments - $p->amount)
                ];
            }
            return $p;
        });

        return response()->json($tenant);
    }

    public function update(Request $request, Tenant $tenant): JsonResponse
    {
        $data = $request->validate([
            'building_id' => 'sometimes|exists:buildings,id',
            'unit_id' => 'sometimes|exists:units,id',
            'name' => 'sometimes|string|max:255',
            'nid_number' => 'sometimes|string|max:100',
            'phone1' => 'sometimes|string|max:20|regex:/^[0-9+\-\s]+$/',
            'phone2' => 'nullable|string|max:20|regex:/^[0-9+\-\s]*$/',
            'profession' => 'nullable|string|max:255',
            'work_location' => 'nullable|string|max:255',
            'family_members' => 'sometimes|integer|min:0',
            'advance_required' => 'sometimes|numeric|min:0',
            'rent_start_date' => 'sometimes|date',
            'agreement_start' => 'sometimes|date',
            'agreement_end' => 'sometimes|date',
            'status' => 'sometimes|in:active,left,notice,blacklisted',
            'relation_status' => 'sometimes|in:owner,tenant,family_member,other',
            'note' => 'nullable|string',
        ]);
        $tenant->update($data);
        if ($request->hasFile('nid_image')) {
            if ($tenant->nid_image) {
                Storage::disk('public')->delete($tenant->nid_image);
            }
            $tenant->update(['nid_image' => $request->file('nid_image')->store('tenants/' . $tenant->id, 'public')]);
        }
        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $file) {
                $path = $file->store('tenants/' . $tenant->id, 'public');
                $tenant->photos()->create(['path' => $path]);
            }
        }
        return response()->json($tenant->fresh()->load(['building', 'unit', 'photos']));
    }

    public function destroy(Tenant $tenant): JsonResponse
    {
        DB::transaction(function () use ($tenant) {
            $unit = $tenant->unit;
            if ($unit) {
                $unit->update(['status' => 'available']);
            }

            foreach ($tenant->photos as $photo) {
                Storage::disk('public')->delete($photo->path);
            }
            if ($tenant->nid_image) {
                Storage::disk('public')->delete($tenant->nid_image);
            }
            $tenant->delete();
        });
        return response()->json(null, 204);
    }

    public function invoices(Tenant $tenant): JsonResponse
    {
        $invoices = $tenant->invoices()->with(['unit:id,name'])->orderByDesc('month')->get();
        $invoices->transform(function ($inv) {
            $inv->due = app(InvoiceService::class)->getInvoiceDue($inv);
            $inv->status = app(InvoiceService::class)->getInvoiceStatus($inv);
            $inv->paid = (float) $inv->payments()->where('type', 'rent')->sum('amount');
            return $inv;
        });
        return response()->json($invoices);
    }

    public function payments(Tenant $tenant): JsonResponse
    {
        $payments = $tenant->payments()->with('invoice:id,month')->orderByDesc('payment_date')->paginate(20);
        return response()->json($payments);
    }
}
