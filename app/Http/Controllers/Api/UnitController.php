<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Unit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UnitController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Unit::query()->with('building:id,name');
        if ($request->filled('building_id')) {
            $query->where('building_id', $request->building_id);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }
        $units = $query->orderBy('name')->paginate($request->get('per_page', 15));
        return response()->json($units);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'building_id' => 'required|exists:buildings,id',
            'name' => 'required|string|max:255',
            'rent_amount' => 'required|numeric|min:0',
            'advance_required' => 'nullable|numeric|min:0',
            'gas_default' => 'nullable|numeric|min:0',
            'water_default' => 'nullable|numeric|min:0',
            'electricity_type' => 'required|in:fixed,meter',
            'internet_default' => 'nullable|numeric|min:0',
            'other_default' => 'nullable|numeric|min:0',
            'status' => 'required|in:available,rented,maintenance,reserved',
        ]);
        $unit = Unit::create($data);
        return response()->json($unit->load('building:id,name'), 201);
    }

    public function show(Unit $unit): JsonResponse
    {
        $unit->load('building');
        return response()->json($unit);
    }

    public function update(Request $request, Unit $unit): JsonResponse
    {
        $data = $request->validate([
            'building_id' => 'sometimes|exists:buildings,id',
            'name' => 'sometimes|string|max:255',
            'rent_amount' => 'sometimes|numeric|min:0',
            'advance_required' => 'nullable|numeric|min:0',
            'gas_default' => 'nullable|numeric|min:0',
            'water_default' => 'nullable|numeric|min:0',
            'electricity_type' => 'sometimes|in:fixed,meter',
            'internet_default' => 'nullable|numeric|min:0',
            'other_default' => 'nullable|numeric|min:0',
            'status' => 'sometimes|in:available,rented,maintenance,reserved',
        ]);
        if (isset($data['status']) && $data['status'] === 'available') {
            $hasActiveTenant = $unit->tenants()->whereIn('status', ['active', 'notice'])->exists();
            if ($hasActiveTenant) {
                return response()->json(['message' => 'Cannot set unit to available while it has an active tenant.'], 422);
            }
        }
        $unit->update($data);
        return response()->json($unit->fresh()->load('building:id,name'));
    }

    public function destroy(Unit $unit): JsonResponse
    {
        $unit->delete();
        return response()->json(null, 204);
    }
}
