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
            $request->validate(['nid_image' => 'required|image|max:5120']);
            $tenant = Tenant::create($data);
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
        $tenant->load(['building', 'unit', 'photos', 'invoices', 'payments']);
        $tenant->advance_due = $this->invoiceService->getAdvanceDueForTenant($tenant);
        $tenant->advance_paid = (float) $tenant->payments()->where('type', 'advance')->sum('amount');
        $tenant->total_outstanding = $this->invoiceService->getTotalOutstandingForTenant($tenant);
        // Add paid, due, status to each invoice so the UI can show "how much per month" clearly
        $tenant->invoices->transform(function ($inv) {
            $inv->paid = (float) $inv->payments()->where('type', 'rent')->sum('amount');
            $inv->due = $this->invoiceService->getInvoiceDue($inv);
            $inv->status = $this->invoiceService->getInvoiceStatus($inv);
            return $inv;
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
        foreach ($tenant->photos as $photo) {
            Storage::disk('public')->delete($photo->path);
        }
        if ($tenant->nid_image) {
            Storage::disk('public')->delete($tenant->nid_image);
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
