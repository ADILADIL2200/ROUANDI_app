<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExternalProvider extends Model
{
    protected $table = 'external_providers';

    protected $fillable = [
        'nom_intervenant',
        'nom_societe',
        'telephone',
        'email',
        'adresse',
        'reference_bon',
    ];
}