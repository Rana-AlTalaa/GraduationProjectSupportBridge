<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AidProject extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'eligibility_criteria' => 'array',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function institution()
    {
        return $this->belongsTo(Institution::class);
    }

    public function representative()
    {
        return $this->belongsTo(Representative::class);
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

    public function feedback()
    {
        return $this->hasMany(AidFeedback::class, 'aid_project_id');
    }
}
