<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Website extends Model
{
    protected $fillable = [
        'organization_id',
        'name',
        'url',
        'admin_url',
        'status',
        'connection_status',
        'last_checked_at',
        'last_connected_at',
        'last_connection_error',
    ];

    protected function casts(): array
    {
        return [
            'last_checked_at' => 'datetime',
            'last_connected_at' => 'datetime',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }


    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isInactive(): bool
    {
        return $this->status === 'inactive';
    }

    public function isSuspended(): bool
    {
        return $this->status === 'suspended';
    }

    public function canSync(): bool
    {
        return $this->isActive();
    }

    public function canBeManaged(): bool
    {
        return !$this->isSuspended();
    }

    public function monitoringLogs(): HasMany
    {
        return $this->hasMany(WebsiteMonitoringLog::class);
    }
}
