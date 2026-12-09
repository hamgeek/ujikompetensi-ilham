<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Komentar\StoreKomentarPermintaanRequest;
use App\Http\Resources\KomentarPermintaanResource;
use App\Models\KomentarPermintaan;
use App\Models\Permintaan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class KomentarPermintaanController extends Controller
{
    public function index(Request $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('view', $permintaan);

        $perPage = min(max((int) $request->input('per_page', 20), 1), 50);

        $query = $permintaan->komentar()->with('user');

        if ($request->filled('search')) {
            $term = trim($request->input('search'));
            $query->where('pesan', 'like', "%{$term}%");
        }

        $paginator = $query->orderBy('created_at')->orderBy('id')->paginate($perPage);

        return $this->paginated($paginator, KomentarPermintaanResource::class, 'Daftar komentar permintaan berhasil diambil');
    }

    public function store(StoreKomentarPermintaanRequest $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('view', $permintaan);

        $komentar = KomentarPermintaan::create([
            'permintaan_id' => $permintaan->id,
            'user_id' => $request->user()->id,
            'pesan' => trim($request->validated('pesan')),
        ]);

        return $this->created(new KomentarPermintaanResource($komentar->load('user')), 'Komentar berhasil dikirim');
    }
}
