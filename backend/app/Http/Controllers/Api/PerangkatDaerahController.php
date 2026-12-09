<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\PerangkatDaerah\StorePerangkatDaerahRequest;
use App\Http\Requests\Api\PerangkatDaerah\UpdatePerangkatDaerahRequest;
use App\Http\Resources\PerangkatDaerahResource;
use App\Models\PerangkatDaerah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PerangkatDaerahController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', PerangkatDaerah::class);

        $perPage = min(max((int) $request->input('per_page', 10), 1), 50);

        $query = PerangkatDaerah::query();

        if ($request->filled('jenis')) {
            $query->where('jenis', $request->input('jenis'));
        }

        if ($request->has('is_active') && $request->input('is_active') !== '') {
            $active = filter_var($request->input('is_active'), FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($active !== null) {
                $query->where('is_active', $active);
            }
        }

        if ($request->filled('search')) {
            $term = trim($request->input('search'));
            $query->where(function ($q) use ($term) {
                $q->where('nama', 'like', "%{$term}%")
                    ->orWhere('kode', 'like', "%{$term}%");
            });
        }

        $paginator = $query->orderBy('nama')->orderByDesc('id')->paginate($perPage);

        return $this->paginated($paginator, PerangkatDaerahResource::class, 'Data perangkat daerah berhasil diambil');
    }

    public function store(StorePerangkatDaerahRequest $request): JsonResponse
    {
        Gate::authorize('create', PerangkatDaerah::class);

        $data = $request->validated();
        $opd = PerangkatDaerah::create([
            'kode' => $data['kode'],
            'nama' => $data['nama'],
            'jenis' => $data['jenis'],
            'is_active' => $data['is_active'] ?? true,
        ]);

        return $this->created(new PerangkatDaerahResource($opd), 'Perangkat daerah berhasil ditambahkan');
    }

    public function show(PerangkatDaerah $perangkatDaerah): JsonResponse
    {
        Gate::authorize('view', $perangkatDaerah);

        return $this->ok(new PerangkatDaerahResource($perangkatDaerah), 'Detail perangkat daerah berhasil diambil');
    }

    public function update(UpdatePerangkatDaerahRequest $request, PerangkatDaerah $perangkatDaerah): JsonResponse
    {
        Gate::authorize('update', $perangkatDaerah);

        $data = $request->validated();
        $payload = [
            'kode' => $data['kode'],
            'nama' => $data['nama'],
            'jenis' => $data['jenis'],
        ];

        if (array_key_exists('is_active', $data)) {
            $payload['is_active'] = (bool) $data['is_active'];
        }

        $perangkatDaerah->update($payload);

        return $this->ok(new PerangkatDaerahResource($perangkatDaerah->refresh()), 'Perangkat daerah berhasil diperbarui');
    }

    public function destroy(PerangkatDaerah $perangkatDaerah): JsonResponse
    {
        Gate::authorize('delete', $perangkatDaerah);

        // cek dulu biar tidak error kalau masih dipakai permintaan atau pengguna aktif
        if ($perangkatDaerah->permintaan()->withTrashed()->exists()) {
            return $this->fail(
                'Perangkat daerah tidak dapat dihapus karena masih memiliki data permintaan terkait. Nonaktifkan statusnya sebagai alternatif.',
                409
            );
        }

        if ($perangkatDaerah->users()->exists()) {
            return $this->fail(
                'Perangkat daerah tidak dapat dihapus karena masih terhubung dengan akun pengguna. Pindahkan atau hapus pengguna terlebih dahulu.',
                409
            );
        }

        $perangkatDaerah->delete();

        return $this->ok(null, 'Perangkat daerah berhasil dihapus');
    }
}
