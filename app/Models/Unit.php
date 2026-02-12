<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Unit extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'building_id',
        'name',
        'rent_amount',
        'advance_required',
        'gas_default',
        'water_default',
        'electricity_type',
        'internet_default',
        'other_default',
        'status',
    ];

    protected $casts = [
        'rent_amount' => 'decimal:2',
        'advance_required' => 'decimal:2',
        'gas_default' => 'decimal:2',
        'water_default' => 'decimal:2',
        'internet_default' => 'decimal:2',
        'other_default' => 'decimal:2',
    ];

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }

    public function tenants(): HasMany
    {
        return $this->hasMany(Tenant::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }
}
