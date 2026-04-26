<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');

            $table->enum('role', [
                'administrateur',
                'technicien',
                'responsable_site',
                'utilisateur'
            ])->default('utilisateur');

            // ✅ Foreign key with cascade delete
            $table->foreignId('site_id')
                  ->nullable()
                  ->constrained('sites')
                  ->onDelete('cascade');

            $table->string('telephone')->nullable();
            $table->string('fonction')->nullable();
            $table->string('service')->nullable();

            $table->timestamp('email_verified_at')->nullable();
            $table->string('remember_token', 100)->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};