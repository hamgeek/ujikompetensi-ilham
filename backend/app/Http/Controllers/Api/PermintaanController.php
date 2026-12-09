<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Permintaan\IndexPermintaanRequest;
use App\Http\Requests\Api\Permintaan\StorePermintaanRequest;
use App\Http\Requests\Api\Permintaan\UpdatePermintaanRequest;
use App\Http\Resources\PermintaanDetailResource;
use App\Http\Resources\PermintaanListResource;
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

        $permintaan = $this->permintaanService->create($request->user(), $request->validated());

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
}
