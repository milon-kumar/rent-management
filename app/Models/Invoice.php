<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'building_id',
        'unit_id',
        'month',
        'rent_amount',
        'gas',
        'water',
        'electricity',
        'internet',
        'other',
        'total_amount',
    ];

    protected $casts = [
        'rent_amount' => 'decimal:2',
        'gas' => 'decimal:2',
        'water' => 'decimal:2',
        'electricity' => 'decimal:2',
        'internet' => 'decimal:2',
        'other' => 'decimal:2',
        'total_amount' => 'decimal:2',
    ];

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
