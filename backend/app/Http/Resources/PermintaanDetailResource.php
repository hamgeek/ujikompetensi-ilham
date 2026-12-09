<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PermintaanDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nomor' => $this->nomor,
            'judul' => $this->judul,
            'jenis' => $this->jenis->value,
            'deskripsi' => $this->deskripsi,
            'status' => $this->status->value,
            'prioritas' => $this->prioritas?->value,
            'target_tanggal' => $this->target_tanggal->toDateString(),
            'perangkat_daerah' => $this->whenLoaded('perangkatDaerah', fn () => $this->perangkatDaerah->nama),
            'perangkat_daerah_detail' => $this->whenLoaded('perangkatDaerah', fn () => [
                'id' => $this->perangkatDaerah->id,
                'kode' => $this->perangkatDaerah->kode,
                'nama' => $this->perangkatDaerah->nama,
                'jenis' => $this->perangkatDaerah->jenis->value,
            ]),
            'pemohon' => $this->whenLoaded('pemohon', fn () => [
                'id' => $this->pemohon->id,
                'name' => $this->pemohon->name,
                'username' => $this->pemohon->username,
            ]),
            'developer' => $this->whenLoaded('developer', function () {
                if (! $this->developer) {
                    return null;
                }

                return [
                    'id' => $this->developer->id,
                    'name' => $this->developer->name,
                    'username' => $this->developer->username,
                ];
            }),
            'alasan_penolakan' => $this->alasan_penolakan,
            'catatan_penyelesaian' => $this->catatan_penyelesaian,
            'milestone' => [
                'verified_at' => $this->verified_at?->timezone('Asia/Jakarta')->toIso8601String(),
                'approved_at' => $this->approved_at?->timezone('Asia/Jakarta')->toIso8601String(),
                'started_at' => $this->started_at?->timezone('Asia/Jakarta')->toIso8601String(),
                'completed_at' => $this->completed_at?->timezone('Asia/Jakarta')->toIso8601String(),
            ],
            'lampiran' => LampiranResource::collection($this->whenLoaded('lampiran')),
            'riwayat_status' => RiwayatStatusResource::collection($this->whenLoaded('riwayatStatus')),
            'created_at' => $this->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
            'updated_at' => $this->updated_at?->timezone('Asia/Jakarta')->toIso8601String(),
        ];
    }
}
