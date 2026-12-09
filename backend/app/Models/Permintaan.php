<?php

namespace App\Models;

use App\Enums\JenisPermintaan;
use App\Enums\PeranUser;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Permintaan extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $table = 'permintaan';

    protected $fillable = [
        'nomor',
        'judul',
        'jenis',
        'deskripsi',
        'target_tanggal',
        'prioritas',
        'status',
        'perangkat_daerah_id',
        'pemohon_id',
        'developer_id',
        'verified_by',
        'alasan_penolakan',
        'catatan_penyelesaian',
        'verified_at',
        'approved_at',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'jenis' => JenisPermintaan::class,
            'prioritas' => PrioritasPermintaan::class,
            'status' => StatusPermintaan::class,
            'target_tanggal' => 'date',
            'verified_at' => 'datetime',
            'approved_at' => 'datetime',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    // filter data otomatis sesuai peran user yang login
    public function scopeForUser(Builder $query, User $user): Builder
    {
        if ($user->peran === PeranUser::Admin) {
            return $query;
        }

        if ($user->peran === PeranUser::Developer) {
            return $query->where('developer_id', $user->id);
        }

        return $query->where('perangkat_daerah_id', $user->perangkat_daerah_id);
    }

    public function perangkatDaerah(): BelongsTo
    {
        return $this->belongsTo(PerangkatDaerah::class, 'perangkat_daerah_id')->withTrashed();
    }

    public function pemohon(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pemohon_id')->withTrashed();
    }

    public function developer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'developer_id')->withTrashed();
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by')->withTrashed();
    }

    public function riwayatStatus(): HasMany
    {
        return $this->hasMany(RiwayatStatus::class, 'permintaan_id');
    }

    public function lampiran(): HasMany
    {
        return $this->hasMany(Lampiran::class, 'permintaan_id');
    }

    public function komentar(): HasMany
    {
        return $this->hasMany(KomentarPermintaan::class, 'permintaan_id');
    }
}
