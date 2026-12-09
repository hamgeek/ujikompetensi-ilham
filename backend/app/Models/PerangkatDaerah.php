<?php

namespace App\Models;

use App\Enums\JenisPerangkatDaerah;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class PerangkatDaerah extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $table = 'perangkat_daerah';

    protected $fillable = [
        'kode',
        'nama',
        'jenis',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'jenis' => JenisPerangkatDaerah::class,
            'is_active' => 'boolean',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'perangkat_daerah_id');
    }

    public function permintaan(): HasMany
    {
        return $this->hasMany(Permintaan::class, 'perangkat_daerah_id');
    }
}
