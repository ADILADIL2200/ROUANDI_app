<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('printers', function (Blueprint $table) {
            $table->id();

            $table->string('code_interne')->unique();
            $table->string('marque');
            $table->string('modele');
            $table->string('numero_serie')->unique();
            $table->string('fabricant');
            $table->string('fournisseur');
            $table->decimal('prix_ht', 10, 2)->nullable();

            $table->string('type');

            // ✅ site relation
            $table->foreignId('site_id')
                  ->constrained('sites')
                  ->cascadeOnDelete();

            $table->string('service_departement')->nullable();

            $table->date('date_reception')->nullable();
            $table->date('date_livraison')->nullable();
            $table->date('date_acquisition')->nullable();

            $table->enum('etat', [
                'operationnelle',
                'en_panne',
                'en_maintenance',
                'hors_service'
            ])->default('operationnelle');

            // ⚠️ مؤقت (legacy)
            $table->string('responsable_utilisateur')->nullable();

            // ✅ الحل الصحيح (NEW)
            $table->foreignId('user_id')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();

            $table->integer('compteur_actuel')->nullable();
            $table->text('observations')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('printers');
    }
};