<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InterventionPart extends Model
{
    protected $fillable = [
        'intervention_id',
        'nom_piece',
        'reference',
        'quantite',
        'etat_piece',
        'motif_remplacement',
        'cout_unitaire',
        'commentaire',
    ];

    public function intervention()
    {
        return $this->belongsTo(Intervention::class);
    }
}