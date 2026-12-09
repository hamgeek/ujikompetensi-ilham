<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KomentarPermintaanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'pesan' => $this->pesan,
            'pengirim' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'username' => $this->user->username,
                'peran' => $this->user->peran->value,
            ]),
            'created_at' => $this->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
        ];
    }
}
