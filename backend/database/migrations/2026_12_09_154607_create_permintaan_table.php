<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('permintaan', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nomor', 30)->unique();
            $table->string('judul', 200);
            $table->string('jenis', 30)->index();
            $table->text('deskripsi');
            $table->date('target_tanggal')->index();
            $table->string('prioritas', 20)->nullable()->index();
            $table->string('status', 20)->default('diajukan')->index();

            $table->foreignUuid('perangkat_daerah_id')
                ->constrained('perangkat_daerah')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            $table->foreignUuid('pemohon_id')
                ->constrained('users')
                ->restrictOnDelete()
                ->cascadeOnUpdate();
            $table->foreignUuid('developer_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();
            $table->foreignUuid('verified_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete()
                ->cascadeOnUpdate();

            $table->text('alasan_penolakan')->nullable();
            $table->text('catatan_penyelesaian')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'perangkat_daerah_id'], 'idx_permintaan_status_opd');
            $table->index(['status', 'developer_id'], 'idx_permintaan_status_dev');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permintaan');
    }
};
