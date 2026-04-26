<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consumables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('printer_id')->constrained('printers');
            $table->string('type');
            $table->string('marque')->nullable();
            $table->string('reference')->nullable();
            $table->string('couleur')->nullable();
            $table->date('date_installation');
            $table->date('date_remplacement')->nullable();
            $table->integer('compteur_installation');
            $table->integer('compteur_remplacement')->nullable();
            $table->integer('pages_imprimees')->nullable();
            $table->integer('duree_utilisation_jours')->nullable();
            $table->enum('statut', ['installe', 'remplace', 'en_cours'])->default('installe');
            $table->text('motif_remplacement')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consumables');
    }
};