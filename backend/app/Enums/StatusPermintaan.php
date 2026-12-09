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

    // alur perpindahan status yang diperbolehkan
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Diajukan => [self::Diverifikasi, self::Ditolak],
            self::Diverifikasi => [self::Disetujui],
            self::Disetujui => [self::Dikerjakan],
            self::Dikerjakan => [self::Selesai],
            self::Ditolak, self::Selesai => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }
}
