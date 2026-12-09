<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RiwayatStatusResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status_dari' => $this->status_dari?->value,
            'status_ke' => $this->status_ke->value,
            'catatan' => $this->catatan,
            'oleh' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'peran' => $this->user->peran->value,
            ]),
            'waktu' => $this->waktu->timezone('Asia/Jakarta')->toIso8601String(),
        ];
    }
}
