<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Lampiran\StoreLampiranRequest;
use App\Http\Resources\LampiranResource;
use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Services\LampiranService;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LampiranController extends Controller
{
    protected LampiranService $lampiranService;

    public function __construct(LampiranService $lampiranService)
    {
        $this->lampiranService = $lampiranService;
    }

    public function store(StoreLampiranRequest $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('create', [Lampiran::class, $permintaan]);

        $lampiran = $this->lampiranService->upload(
            $permintaan,
            $request->user(),
            $request->file('file')
        );

        return $this->created(new LampiranResource($lampiran), 'Lampiran berhasil diunggah');
    }

    public function download(Request $request, Lampiran $lampiran): StreamedResponse
    {
        Gate::authorize('view', $lampiran);

        $this->lampiranService->assertFileExists($lampiran);

        $headers = [
            'Content-Type' => $lampiran->tipe,
            'X-Content-Type-Options' => 'nosniff',
        ];

        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk($lampiran->disk);

        if ($request->boolean('inline')) {
            return $disk->response($lampiran->path, $lampiran->nama_file, $headers, 'inline');
        }

        return $disk->download($lampiran->path, $lampiran->nama_file, $headers);
    }

    public function destroy(Lampiran $lampiran): JsonResponse
    {
        Gate::authorize('delete', $lampiran);

        $this->lampiranService->delete($lampiran);

        return $this->ok(null, 'Lampiran berhasil dihapus');
    }
}
