<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Beneficiary extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'household_information' => 'array',
            'submitted_at' => 'datetime',
            'ngo_verified_at' => 'datetime',
            'platform_verified_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function household()
    {
        return $this->belongsTo(Household::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function qrCode()
    {
        return $this->hasOne(QrCode::class);
    }

    public function assignments()
    {
        return $this->hasMany(AidAssignment::class);
    }

    public function distributions()
    {
        return $this->hasMany(AidDistribution::class);
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function aidFeedback()
    {
        return $this->hasMany(AidFeedback::class);
    }

    public function familyMembers()
    {
        return $this->hasMany(FamilyMember::class);
    }

    public function additionalFamilyMembersLimit(): int
    {
        return max(((int) $this->family_size) - 1, 0);
    }

    public function registeredFamilyMembersCount(): int
    {
        if ($this->relationLoaded('familyMembers')) {
            return $this->familyMembers->count();
        }

        return $this->familyMembers()->count();
    }

    public function registeredHouseholdSize(): int
    {
        return $this->registeredFamilyMembersCount() + 1;
    }

    public function remainingFamilyMemberSlots(): int
    {
        return max(
            $this->additionalFamilyMembersLimit() - $this->registeredFamilyMembersCount(),
            0
        );
    }

    public function canAddFamilyMembers(): bool
    {
        return $this->remainingFamilyMemberSlots() > 0;
    }
}
