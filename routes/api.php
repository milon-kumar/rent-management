<?php

use Illuminate\Support\Facades\Route;

// Public
Route::post('/login', [App\Http\Controllers\Api\AuthController::class, 'login']);

// Protected
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [App\Http\Controllers\Api\AuthController::class, 'logout']);
    Route::get('/user', [App\Http\Controllers\Api\AuthController::class, 'user']);

    Route::apiResource('buildings', App\Http\Controllers\Api\BuildingController::class);
    Route::apiResource('units', App\Http\Controllers\Api\UnitController::class);
    Route::post('tenants/{tenant}/update', [App\Http\Controllers\Api\TenantController::class, 'update']);
    Route::apiResource('tenants', App\Http\Controllers\Api\TenantController::class);
    Route::get('tenants/{tenant}/invoices', [App\Http\Controllers\Api\TenantController::class, 'invoices']);
    Route::get('tenants/{tenant}/payments', [App\Http\Controllers\Api\TenantController::class, 'payments']);

    Route::get('invoices', [App\Http\Controllers\Api\InvoiceController::class, 'index']);
    Route::post('invoices', [App\Http\Controllers\Api\InvoiceController::class, 'store']);
    Route::post('invoices/generate', [App\Http\Controllers\Api\InvoiceController::class, 'generate']);
    Route::get('invoices/{invoice}', [App\Http\Controllers\Api\InvoiceController::class, 'show']);
    Route::put('invoices/{invoice}', [App\Http\Controllers\Api\InvoiceController::class, 'update']);
    Route::delete('invoices/{invoice}', [App\Http\Controllers\Api\InvoiceController::class, 'destroy']);
    Route::get('invoices/{invoice}/payments', [App\Http\Controllers\Api\InvoiceController::class, 'payments']);
    Route::get('invoices/tenant/{tenant}/pdf', [App\Http\Controllers\Api\InvoiceController::class, 'tenantPdf']);

    Route::apiResource('payments', App\Http\Controllers\Api\PaymentController::class)->only(['index', 'store', 'show']);

    Route::get('reports', [App\Http\Controllers\Api\ReportController::class, 'index']);
    Route::get('reports/export', [App\Http\Controllers\Api\ReportController::class, 'export']);

    Route::get('collections', [App\Http\Controllers\Api\CollectionsController::class, 'index']);

    Route::get('dashboard', [App\Http\Controllers\Api\DashboardController::class, 'index']);

    Route::get('settings', [App\Http\Controllers\Api\SettingsController::class, 'index']);
    Route::put('settings', [App\Http\Controllers\Api\SettingsController::class, 'update']);
});
