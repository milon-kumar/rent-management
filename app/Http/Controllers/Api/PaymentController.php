<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function __construct(
        protected PaymentService $paymentService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = \App\Models\Payment::query()->with(['tenant:id,name', 'invoice:id,month']);
        if ($request->filled('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        if ($request->filled('invoice_id')) {
            $query->where('invoice_id', $request->invoice_id);
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        $payments = $query->orderByDesc('payment_date')->paginate($request->get('per_page', 20));
        return response()->json($payments);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'invoice_id' => 'nullable|exists:invoices,id',
            'type' => 'required|in:rent,advance,other',
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string|max:255',
            'payment_date' => 'required|date',
            'note' => 'nullable|string',
        ]);
        $tenant = Tenant::findOrFail($data['tenant_id']);
        $payment = $this->paymentService->addPayment($tenant, $data);
        return response()->json($payment, 201);
    }

    public function show(\App\Models\Payment $payment): JsonResponse
    {
        $payment->load(['tenant', 'invoice']);
        return response()->json($payment);
    }
}
