<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Institution extends Model
{
    protected $guarded = [];

    protected $appends = ['logo_url'];

    protected function casts(): array
    {
        return [
            'established_at' => 'date',
            'work_fields' => 'array',
            'social_links' => 'array',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'approved_at' => 'datetime',
        ];
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function representatives()
    {
        return $this->hasMany(Representative::class);
    }

    public function projects()
    {
        return $this->hasMany(AidProject::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function getLogoUrlAttribute(): ?string
    {
        if ($this->relationLoaded('documents')) {
            return $this->documents
                ->where('type', 'institution_logo')
                ->sortByDesc('id')
                ->first()?->path;
        }

        return $this->documents()
            ->where('type', 'institution_logo')
            ->latest('id')
            ->value('path');
    }
}
