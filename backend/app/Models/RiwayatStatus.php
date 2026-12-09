<?php

namespace App\Models;

use App\Enums\StatusPermintaan;
use App\Exceptions\ApiException;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatStatus extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'riwayat_status';

    public $timestamps = false;

    protected $fillable = [
        'permintaan_id',
        'status_dari',
        'status_ke',
        'user_id',
        'catatan',
        'waktu',
    ];

    // riwayat status bersifat permanen, gak boleh diubah atau dihapus
    protected static function booted(): void
    {
        static::updating(function () {
            throw new ApiException('Riwayat status bersifat permanen dan tidak dapat diubah.', 409);
        });

        static::deleting(function () {
            throw new ApiException('Riwayat status bersifat permanen dan tidak dapat dihapus.', 409);
        });
    }

    protected function casts(): array
    {
        return [
            'status_dari' => StatusPermintaan::class,
            'status_ke' => StatusPermintaan::class,
            'waktu' => 'datetime',
        ];
    }

    public function permintaan(): BelongsTo
    {
        return $this->belongsTo(Permintaan::class, 'permintaan_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id')->withTrashed();
    }
}
