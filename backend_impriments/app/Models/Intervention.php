<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Intervention extends Model
{
    protected $fillable = [
        'printer_id',
        'incident_request_id',
        'technicien_id',
        'external_provider_id',
        'type_intervenant',
        'type_intervention',
        'date_intervention',
        'description_probleme',
        'diagnostic',
        'actions_effectuees',
        'resultat',
        'etat_avant',
        'etat_apres',
        'duree_minutes',
        'compteur_imprimante',
        'cout',
        'observations',
        'statut',
    ];

    public function parts()
    {
        return $this->hasMany(InterventionPart::class);
    }
}