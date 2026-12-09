<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_status', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('permintaan_id')
                ->constrained('permintaan')
                ->cascadeOnDelete()
                ->cascadeOnUpdate();
            $table->string('status_dari', 20)->nullable();
            $table->string('status_ke', 20);
            $table->foreignUuid('user_id')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            $table->text('catatan')->nullable();
            $table->timestamp('waktu')->useCurrent()->index();

            $table->index(['permintaan_id', 'waktu'], 'idx_riwayat_permintaan_waktu');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_status');
    }
};
