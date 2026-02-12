<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Tenant extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'building_id',
        'unit_id',
        'name',
        'nid_number',
        'nid_image',
        'phone1',
        'phone2',
        'profession',
        'work_location',
        'family_members',
        'advance_required',
        'rent_start_date',
        'agreement_start',
        'agreement_end',
        'status',
        'relation_status',
        'agreement_accepted',
        'agreement_accepted_at',
        'note',
    ];

    protected $casts = [
        'rent_start_date' => 'date',
        'agreement_start' => 'date',
        'agreement_end' => 'date',
        'advance_required' => 'decimal:2',
        'agreement_accepted' => 'boolean',
        'agreement_accepted_at' => 'datetime',
    ];

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function photos(): HasMany
    {
        return $this->hasMany(TenantPhoto::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
