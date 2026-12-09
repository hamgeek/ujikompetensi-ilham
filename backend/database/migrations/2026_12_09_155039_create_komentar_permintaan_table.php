<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('komentar_permintaan', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('permintaan_id')
                ->constrained('permintaan')
                ->cascadeOnDelete()
                ->cascadeOnUpdate();
            $table->foreignUuid('user_id')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            $table->text('pesan');
            $table->timestamps();

            $table->index(['permintaan_id', 'created_at'], 'idx_komentar_permintaan_created');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('komentar_permintaan');
    }
};
