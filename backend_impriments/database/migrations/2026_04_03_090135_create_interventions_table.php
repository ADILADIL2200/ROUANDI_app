<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('interventions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('printer_id')->constrained('printers');
            $table->foreignId('incident_request_id')->nullable()->constrained('incident_requests');
            $table->foreignId('technicien_id')->nullable()->constrained('users');
            $table->foreignId('external_provider_id')->nullable()->constrained('external_providers');
            $table->enum('type_intervenant', ['interne', 'externe']);
            $table->enum('type_intervention', ['corrective', 'preventive', 'depannage', 'remplacement_consommable', 'controle_technique']);
            $table->date('date_intervention');
            $table->text('description_probleme')->nullable();
            $table->text('diagnostic')->nullable();
            $table->text('actions_effectuees')->nullable();
            $table->text('resultat')->nullable();
            $table->enum('etat_avant', ['operationnelle', 'en_panne', 'degradee'])->nullable();
            $table->enum('etat_apres', ['operationnelle', 'en_panne', 'degradee'])->nullable();
            $table->integer('duree_minutes')->nullable();
            $table->integer('compteur_imprimante')->nullable();
            $table->decimal('cout', 10, 2)->nullable();
            $table->text('observations')->nullable();
            $table->enum('statut', ['en_cours', 'cloturee'])->default('en_cours');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('interventions');
    }
};