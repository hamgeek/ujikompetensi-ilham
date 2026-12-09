<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->email,
            'peran' => $this->peran->value,
            'is_active' => $this->is_active,
            'perangkat_daerah' => $this->whenLoaded('perangkatDaerah', function () {
                if (! $this->perangkatDaerah) {
                    return null;
                }

                return [
                    'id' => $this->perangkatDaerah->id,
                    'kode' => $this->perangkatDaerah->kode,
                    'nama' => $this->perangkatDaerah->nama,
                    'jenis' => $this->perangkatDaerah->jenis->value,
                ];
            }),
            'created_at' => $this->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
            'updated_at' => $this->updated_at?->timezone('Asia/Jakarta')->toIso8601String(),
        ];
    }
}
