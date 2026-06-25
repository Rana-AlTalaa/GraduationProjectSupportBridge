<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AidAssignment extends Model
{
    protected $guarded = [];

    public function project()
    {
        return $this->belongsTo(AidProject::class, 'aid_project_id');
    }

    public function beneficiary()
    {
        return $this->belongsTo(Beneficiary::class);
    }
}
