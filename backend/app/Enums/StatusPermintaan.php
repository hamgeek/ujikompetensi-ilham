<?php

namespace App\Enums;

enum StatusPermintaan: string
{
    case Diajukan = 'diajukan';
    case Diverifikasi = 'diverifikasi';
    case Ditolak = 'ditolak';
    case Disetujui = 'disetujui';
    case Dikerjakan = 'dikerjakan';
    case Selesai = 'selesai';

    public function label(): string
    {
        return match ($this) {
            self::Diajukan => 'Diajukan',
            self::Diverifikasi => 'Diverifikasi',
            self::Ditolak => 'Ditolak',
            self::Disetujui => 'Disetujui',
            self::Dikerjakan => 'Dikerjakan',
            self::Selesai => 'Selesai',
        };
    }
}
