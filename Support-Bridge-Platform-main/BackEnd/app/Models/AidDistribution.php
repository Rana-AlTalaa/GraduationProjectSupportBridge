<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AidDistribution extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'delivered_at' => 'datetime',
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

    public function feedback()
    {
        return $this->hasOne(AidFeedback::class, 'aid_distribution_id');
    }
}
