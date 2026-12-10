<?php

namespace App\Notifications;

use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PermintaanStatusChangedNotification extends Notification
{
    use Queueable;

    public Permintaan $permintaan;

    public User $actor;

    public function __construct(Permintaan $permintaan, User $actor)
    {
        $this->permintaan = $permintaan;
        $this->actor = $actor;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        $status = $this->permintaan->status->value;

        return [
            'event' => 'status_changed',
            'judul' => 'Status Permintaan Diperbarui',
            'pesan' => "Permintaan {$this->permintaan->nomor} berubah status menjadi '{$status}' oleh {$this->actor->name}.",
            'permintaan_id' => $this->permintaan->id,
            'nomor_permintaan' => $this->permintaan->nomor,
            'status_ke' => $status,
        ];
    }
}
