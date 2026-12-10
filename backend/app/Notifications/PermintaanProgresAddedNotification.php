<?php

namespace App\Notifications;

use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PermintaanProgresAddedNotification extends Notification
{
    use Queueable;

    public Permintaan $permintaan;

    public User $developer;

    public function __construct(Permintaan $permintaan, User $developer)
    {
        $this->permintaan = $permintaan;
        $this->developer = $developer;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'event' => 'progres_added',
            'judul' => 'Catatan Progres Baru',
            'pesan' => "{$this->developer->name} menambahkan catatan progres terbaru pada {$this->permintaan->nomor}.",
            'permintaan_id' => $this->permintaan->id,
            'nomor_permintaan' => $this->permintaan->nomor,
            'status_ke' => $this->permintaan->status->value,
        ];
    }
}
