<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('intervention_parts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('intervention_id')->constrained('interventions')->onDelete('cascade');
            $table->string('nom_piece');
            $table->string('reference')->nullable();
            $table->integer('quantite')->default(1);
            $table->enum('etat_piece', ['neuve', 'reconditionnee', 'occasion']);
            $table->text('motif_remplacement')->nullable();
            $table->decimal('cout_unitaire', 10, 2)->nullable();
            $table->text('commentaire')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('intervention_parts');
    }
};