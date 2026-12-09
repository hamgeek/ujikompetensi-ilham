<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lampiran', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('permintaan_id')
                ->constrained('permintaan')
                ->cascadeOnDelete()
                ->cascadeOnUpdate();
            $table->foreignUuid('uploaded_by')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            $table->string('nama_file', 255);
            $table->string('path', 255);
            $table->string('disk', 30)->default('local');
            $table->unsignedInteger('ukuran');
            $table->string('tipe', 100);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lampiran');
    }
};
