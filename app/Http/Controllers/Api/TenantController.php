<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
    ) {}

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
            $query->where('name', 'like', '%' . $request->search . '%');
        }
        $tenants = $query->orderBy('name')->paginate($request->get('per_page', 15));
        $tenants->getCollection()->transform(function (Tenant $t) {
            $t->advance_due = $this->invoiceService->getAdvanceDueForTenant($t);
            $t->total_outstanding = $this->invoiceService->getTotalOutstandingForTenant($t);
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
            'profession' => 'nullable|string',
            'work_location' => 'nullable|string',
            'family_members' => 'nullable|integer|min:0',
            'advance_required' => 'required|numeric|min:0',
            'rent_start_date' => 'required|date',
            'agreement_start' => 'required|date',
            'agreement_end' => 'required|date|after_or_equal:agreement_start',
            'status' => 'required|in:active,left,notice,blacklisted',
            'note' => 'nullable|string',
        ]);
        $tenant = DB::transaction(function () use ($data, $request) {
            $tenant = Tenant::create($data);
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
        $tenant->load(['building', 'unit', 'photos', 'invoices', 'payments']);
        $tenant->advance_due = $this->invoiceService->getAdvanceDueForTenant($tenant);
        $tenant->advance_paid = (float) $tenant->payments()->where('type', 'advance')->sum('amount');
        $tenant->total_outstanding = $this->invoiceService->getTotalOutstandingForTenant($tenant);
        return response()->json($tenant);
    }

    public function update(Request $request, Tenant $tenant): JsonResponse
    {
        $data = $request->validate([
            'building_id' => 'sometimes|exists:buildings,id',
            'unit_id' => 'sometimes|exists:units,id',
            'name' => 'sometimes|string|max:255',
            'profession' => 'nullable|string',
            'work_location' => 'nullable|string',
            'family_members' => 'nullable|integer|min:0',
            'advance_required' => 'sometimes|numeric|min:0',
            'rent_start_date' => 'sometimes|date',
            'agreement_start' => 'sometimes|date',
            'agreement_end' => 'sometimes|date',
            'status' => 'sometimes|in:active,left,notice,blacklisted',
            'note' => 'nullable|string',
        ]);
        $tenant->update($data);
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
        foreach ($tenant->photos as $photo) {
            Storage::disk('public')->delete($photo->path);
        }
        $tenant->delete();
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
