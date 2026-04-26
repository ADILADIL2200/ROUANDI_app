<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SitesTableSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('sites')->insert([
            [
                'name' => 'Site Casablanca',
                'code_projet' => 'CASA-001',
                'ville' => 'Casablanca',
                'adresse' => 'Maarif',
                'administrateur' => 'Admin Casa',
                'statut' => 'actif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Site Rabat',
                'code_projet' => 'RAB-002',
                'ville' => 'Rabat',
                'adresse' => 'Agdal',
                'administrateur' => 'Admin Rabat',
                'statut' => 'actif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Site Marrakech',
                'code_projet' => 'MAR-003',
                'ville' => 'Marrakech',
                'adresse' => 'Guéliz',
                'administrateur' => 'Admin Marrakech',
                'statut' => 'inactif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
} 