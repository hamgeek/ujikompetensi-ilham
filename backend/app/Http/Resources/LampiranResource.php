<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LampiranResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama_file' => $this->nama_file,
            'ukuran' => $this->ukuran,
            'tipe' => $this->tipe,
            'download_url' => route('api.lampiran.download', ['lampiran' => $this->id]),
            'preview_url' => route('api.lampiran.download', ['lampiran' => $this->id, 'inline' => 1]),
        ];
    }
}
