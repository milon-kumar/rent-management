<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Building;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BuildingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Building::query()->withCount('units');
        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        $buildings = $query->orderBy('name')->paginate($request->get('per_page', 15));
        return response()->json($buildings);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:building,shop',
            'address' => 'nullable|string',
            'location' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'description' => 'nullable|string',
            'status' => 'required|in:active,inactive',
        ]);
        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('buildings', 'public');
        }
        $building = Building::create($data);
        return response()->json($building->loadCount('units'), 201);
    }

    public function show(Building $building): JsonResponse
    {
        $building->load(['units', 'tenants'])->loadCount('units');
        return response()->json($building);
    }

    public function update(Request $request, Building $building): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'type' => 'sometimes|in:building,shop',
            'address' => 'nullable|string',
            'location' => 'nullable|string',
            'image' => 'nullable|image|max:2048',
            'description' => 'nullable|string',
            'status' => 'sometimes|in:active,inactive',
        ]);
        if ($request->hasFile('image')) {
            if ($building->image) {
                Storage::disk('public')->delete($building->image);
            }
            $data['image'] = $request->file('image')->store('buildings', 'public');
        }
        $building->update($data);
        return response()->json($building->fresh()->loadCount('units'));
    }

    public function destroy(Building $building): JsonResponse
    {
        if ($building->image) {
            Storage::disk('public')->delete($building->image);
        }
        $building->delete();
        return response()->json(null, 204);
    }
}
