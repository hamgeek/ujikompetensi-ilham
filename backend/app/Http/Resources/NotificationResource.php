<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $payload = $this->data;

        return [
            'id' => $this->id,
            'event' => $payload['event'] ?? null,
            'judul' => $payload['judul'] ?? null,
            'pesan' => $payload['pesan'] ?? null,
            'permintaan_id' => $payload['permintaan_id'] ?? null,
            'nomor_permintaan' => $payload['nomor_permintaan'] ?? null,
            'status_ke' => $payload['status_ke'] ?? null,
            'read_at' => $this->read_at?->timezone('Asia/Jakarta')->toIso8601String(),
            'created_at' => $this->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
        ];
    }
}
