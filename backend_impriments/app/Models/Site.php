<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Site extends Model
{
       protected $fillable = [
        'name',
        'code_projet',
        'ville',
        'adresse',
        'administrateur',
        'statut',
    ];
       public function users()
    {
        return $this->hasMany(User::class);
    }
    //
}
