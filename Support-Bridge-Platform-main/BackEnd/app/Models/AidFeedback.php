<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AidFeedback extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'features' => 'array',
        ];
    }

    public function project()
    {
        return $this->belongsTo(AidProject::class, 'aid_project_id');
    }

    public function beneficiary()
    {
        return $this->belongsTo(Beneficiary::class);
    }

    public function representative()
    {
        return $this->belongsTo(Representative::class);
    }

    public function institution()
    {
        return $this->belongsTo(Institution::class);
    }

    public function distribution()
    {
        return $this->belongsTo(AidDistribution::class, 'aid_distribution_id');
    }
}
