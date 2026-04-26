<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UsersTableSeeder extends Seeder
{
    public function run(): void
    {
        // مثال: 4 users مختلفين
        DB::table('users')->insert([
            [
                'name' => 'Amin',
                'email' => 'admin@example.com',
                'password' => Hash::make('password123'),
                'role' => 'administrateur',
                'site_id' => null, // ما مربوط بأي site
                'telephone' => '0600000000',
                'fonction' => 'Manager',
                'service' => 'IT',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'khalid',
                'email' => 'tech1@example.com',
                'password' => Hash::make('password123'),
                'role' => 'technicien',
                'site_id' => 1, // site Casablanca
                'telephone' => '0611111111',
                'fonction' => 'Support',
                'service' => 'Maintenance',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Hassan',
                'email' => 'resp@example.com',
                'password' => Hash::make('password123'),
                'role' => 'responsable_site',
                'site_id' => 2, // site Rabat
                'telephone' => '0622222222',
                'fonction' => 'Supervisor',
                'service' => 'Operations',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Aalawi',
                'email' => 'user@example.com',
                'password' => Hash::make('password123'),
                'role' => 'utilisateur',
                'site_id' => 3, // site Marrakech
                'telephone' => null,
                'fonction' => null,
                'service' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}