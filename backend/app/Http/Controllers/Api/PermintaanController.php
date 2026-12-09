<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Permintaan\IndexPermintaanRequest;
use App\Http\Requests\Api\Permintaan\StorePermintaanRequest;
use App\Http\Requests\Api\Permintaan\StoreProgresPermintaanRequest;
use App\Http\Requests\Api\Permintaan\UpdatePermintaanRequest;
use App\Http\Requests\Api\Permintaan\UpdateStatusPermintaanRequest;
use App\Http\Resources\PermintaanDetailResource;
use App\Http\Resources\PermintaanListResource;
use App\Http\Resources\RiwayatStatusResource;
use App\Models\Permintaan;
use App\Services\PermintaanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class PermintaanController extends Controller
{
    protected PermintaanService $permintaanService;

    public function __construct(PermintaanService $permintaanService)
    {
        $this->permintaanService = $permintaanService;
    }

    public function index(IndexPermintaanRequest $request): JsonResponse
    {
        Gate::authorize('viewAny', Permintaan::class);

        $paginator = $this->permintaanService->paginateForUser(
            $request->user(),
            $request->only(['status', 'prioritas', 'jenis', 'perangkat_daerah_id', 'search', 'page', 'per_page'])
        );

        return $this->paginated($paginator, PermintaanListResource::class, 'Data permintaan berhasil diambil');
    }

    public function show(Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('view', $permintaan);

        $detail = $this->permintaanService->loadDetail($permintaan);

        return $this->ok(new PermintaanDetailResource($detail), 'Detail permintaan berhasil diambil');
    }

    public function store(StorePermintaanRequest $request): JsonResponse
    {
        Gate::authorize('create', Permintaan::class);

        $permintaan = $this->permintaanService->create(
            $request->user(),
            $request->validated(),
            $request->file('lampiran')
        );

        return $this->created(new PermintaanListResource($permintaan), 'Permintaan berhasil diajukan');
    }

    public function update(UpdatePermintaanRequest $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('update', $permintaan);

        $updated = $this->permintaanService->update($permintaan, $request->validated());

        return $this->ok(new PermintaanListResource($updated), 'Permintaan berhasil diperbarui');
    }

    public function destroy(Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('delete', $permintaan);

        $this->permintaanService->delete($permintaan);

        return $this->ok(null, 'Permintaan berhasil dihapus');
    }

    public function updateStatus(UpdateStatusPermintaanRequest $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('transitionStatus', $permintaan);

        $updated = $this->permintaanService->transitionStatus(
            $permintaan,
            $request->user(),
            $request->validated()
        );

        return $this->ok([
            'id' => $updated->id,
            'nomor' => $updated->nomor,
            'status' => $updated->status->value,
            'prioritas' => $updated->prioritas?->value,
            'developer_id' => $updated->developer_id,
            'updated_at' => $updated->updated_at?->timezone('Asia/Jakarta')->toIso8601String(),
        ], "Status permintaan berhasil diperbarui menjadi {$updated->status->value}");
    }

    public function storeProgres(StoreProgresPermintaanRequest $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('storeProgres', $permintaan);

        $riwayat = $this->permintaanService->storeProgres(
            $permintaan,
            $request->user(),
            $request->validated('catatan')
        );

        return $this->created(new RiwayatStatusResource($riwayat), 'Catatan progres berhasil ditambahkan');
    }

    public function riwayat(Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('view', $permintaan);

        $list = $this->permintaanService->listRiwayat($permintaan);

        return $this->ok(
            RiwayatStatusResource::collection($list)->resolve(),
            'Riwayat status permintaan berhasil diambil'
        );
    }
}
