<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Consumable extends Model
{
    protected $fillable = [
        'printer_id',
        'type',
        'marque',
        'reference',
        'couleur',
        'date_installation',
        'date_remplacement',
        'compteur_installation',
        'compteur_remplacement',
        'pages_imprimees',
        'duree_utilisation_jours',
        'statut',
        'motif_remplacement'
    ];

    /*
    |--------------------------------------------------------------------------
    | Relation with Printer
    |--------------------------------------------------------------------------
    */

    public function printer()
    {
        return $this->belongsTo(Printer::class);
    }
}