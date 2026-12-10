<?php

namespace App\Notifications;

use App\Models\KomentarPermintaan;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class KomentarPermintaanCreatedNotification extends Notification
{
    use Queueable;

    public Permintaan $permintaan;

    public KomentarPermintaan $komentar;

    public User $sender;

    public function __construct(Permintaan $permintaan, KomentarPermintaan $komentar, User $sender)
    {
        $this->permintaan = $permintaan;
        $this->komentar = $komentar;
        $this->sender = $sender;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'event' => 'komentar_created',
            'judul' => 'Komentar Baru pada Permintaan',
            'pesan' => "{$this->sender->name} menambahkan komentar pada {$this->permintaan->nomor}.",
            'permintaan_id' => $this->permintaan->id,
            'nomor_permintaan' => $this->permintaan->nomor,
            'status_ke' => $this->permintaan->status->value,
        ];
    }
}
