<?php

namespace App\Services;

use App\Enums\StatusPermintaan;
use App\Exceptions\ApiException;
use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class LampiranService
{
    public function upload(Permintaan $permintaan, User $uploader, UploadedFile $file, bool $enforceDiajukan = true): Lampiran
    {
        if ($enforceDiajukan && $permintaan->status !== StatusPermintaan::Diajukan) {
            throw new ApiException(
                "Lampiran tidak dapat ditambahkan karena status permintaan sudah '{$permintaan->status->value}'.",
                409
            );
        }

        $ext = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: 'bin');
        $filename = Str::uuid()->toString().'.'.$ext;
        $dir = "lampiran/{$permintaan->id}";
        $storedPath = Storage::disk('local')->putFileAs($dir, $file, $filename);

        if (! is_string($storedPath)) {
            throw new ApiException('Gagal menyimpan berkas lampiran.', 409);
        }

        return Lampiran::create([
            'permintaan_id' => $permintaan->id,
            'uploaded_by' => $uploader->id,
            'nama_file' => $file->getClientOriginalName(),
            'path' => $storedPath,
            'disk' => 'local',
            'ukuran' => (int) $file->getSize(),
            'tipe' => $file->getMimeType() ?? $file->getClientMimeType(),
        ]);
    }

    public function delete(Lampiran $lampiran): void
    {
        $lampiran->loadMissing('permintaan');

        if ($lampiran->permintaan->status !== StatusPermintaan::Diajukan) {
            throw new ApiException(
                "Lampiran tidak dapat dihapus karena status permintaan sudah '{$lampiran->permintaan->status->value}'.",
                409
            );
        }

        $disk = $lampiran->disk;
        $path = $lampiran->path;

        DB::transaction(function () use ($lampiran) {
            $lampiran->delete();
        });

        if (Storage::disk($disk)->exists($path)) {
            Storage::disk($disk)->delete($path);
        }
    }

    public function assertFileExists(Lampiran $lampiran): void
    {
        if (! Storage::disk($lampiran->disk)->exists($lampiran->path)) {
            throw new NotFoundHttpException('Berkas lampiran tidak ditemukan di penyimpanan.');
        }
    }
}
