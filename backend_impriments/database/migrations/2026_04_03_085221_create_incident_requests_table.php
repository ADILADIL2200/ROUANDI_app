<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incident_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('printer_id')->constrained('printers');
            $table->foreignId('user_id')->constrained('users');
            $table->date('date_declaration');
            $table->string('type_panne');
            $table->enum('priorite', ['basse', 'normale', 'haute', 'urgente'])->default('normale');
            $table->text('description');
            $table->enum('statut', ['en_attente', 'affectee', 'en_cours', 'resolue', 'cloturee'])->default('en_attente');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incident_requests');
    }
};