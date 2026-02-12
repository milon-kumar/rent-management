<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function index(): JsonResponse
    {
        $keys = [
            'agreement_template',
            'invoice_template',
            'default_bill_settings',
            'late_fee_settings',
            'sms_templates',
        ];
        $settings = [];
        foreach ($keys as $key) {
            $settings[$key] = Setting::get($key);
        }
        return response()->json($settings);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'agreement_template' => 'nullable|string',
            'invoice_template' => 'nullable|string',
            'default_bill_settings' => 'nullable|array',
            'late_fee_settings' => 'nullable|array',
            'sms_templates' => 'nullable|array',
        ]);
        foreach ($data as $key => $value) {
            if ($value !== null) {
                Setting::set($key, $value);
            }
        }
        return response()->json(['message' => 'Settings updated']);
    }
}
