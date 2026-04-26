<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ✅ شغّل sites أولاً
        $this->call([
            SitesTableSeeder::class,
                    UsersTableSeeder::class,

        ]);

        // (اختياري) users factory
        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
    }
}