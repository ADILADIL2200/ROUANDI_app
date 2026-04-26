<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Printer extends Model
{
    protected $fillable = [
        'code_interne',
        'marque',
        'modele',
        'numero_serie',
        'fabricant',
        'fournisseur',
        'prix_ht',
        'type',
        'site_id',
        'service_departement',
        'date_reception',
        'date_livraison',
        'date_acquisition',
        'etat',
        'responsable_utilisateur',
        'user_id',
        'compteur_actuel',
        'observations',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relation with User
    |--------------------------------------------------------------------------
    */

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /*
    |--------------------------------------------------------------------------
    | Relation with Site
    |--------------------------------------------------------------------------
    */

    public function site()
    {
        return $this->belongsTo(Site::class, 'site_id');
    }

    /*
    |--------------------------------------------------------------------------
    | Relation with Consumables
    |--------------------------------------------------------------------------
    */

    public function consumables()
    {
        return $this->hasMany(Consumable::class);
    }
}