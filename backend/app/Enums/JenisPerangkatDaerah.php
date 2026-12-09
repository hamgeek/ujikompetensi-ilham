<?php

namespace App\Enums;

enum JenisPerangkatDaerah: string
{
    case Dinas = 'dinas';
    case Badan = 'badan';
    case Kecamatan = 'kecamatan';

    public function label(): string
    {
        return match ($this) {
            self::Dinas => 'Dinas',
            self::Badan => 'Badan',
            self::Kecamatan => 'Kecamatan',
        };
    }
}
