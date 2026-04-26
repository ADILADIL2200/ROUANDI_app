<?php

namespace App\Models;

use Laravel\Sanctum\HasApiTokens; // ✅ important
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable; // ✅ added HasApiTokens

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',     
        'site_id',
        'telephone',
        'fonction',
        'service',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    // علاقة belongsTo مع Site
    public function site()
    {
        return $this->belongsTo(Site::class);
    }
}