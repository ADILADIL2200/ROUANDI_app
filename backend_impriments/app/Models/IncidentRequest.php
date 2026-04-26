<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Printer;
use App\Models\User;

class IncidentRequest extends Model
{
    protected $fillable = [
        'printer_id',
        'user_id',
        'date_declaration',
        'type_panne',
        'priorite',
        'description',
        'statut',
    ];

    public function printer()
    {
        return $this->belongsTo(Printer::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}