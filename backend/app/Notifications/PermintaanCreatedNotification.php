<?php

namespace App\Notifications;

use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PermintaanCreatedNotification extends Notification
{
    use Queueable;

    public Permintaan $permintaan;

    public User $pemohon;

    public function __construct(Permintaan $permintaan, User $pemohon)
    {
        $this->permintaan = $permintaan;
        $this->pemohon = $pemohon;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $opdNama = $this->permintaan->perangkatDaerah->nama;

        return [
            'event' => 'permintaan_created',
            'judul' => 'Permintaan Baru Diajukan',
            'pesan' => "Permintaan {$this->permintaan->nomor} diajukan oleh {$this->pemohon->name} ({$opdNama}).",
            'permintaan_id' => $this->permintaan->id,
            'nomor_permintaan' => $this->permintaan->nomor,
            'status_ke' => $this->permintaan->status->value,
        ];
    }
}
