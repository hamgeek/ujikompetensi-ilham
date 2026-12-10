<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Komentar\StoreKomentarPermintaanRequest;
use App\Http\Resources\KomentarPermintaanResource;
use App\Models\KomentarPermintaan;
use App\Models\Permintaan;
use App\Services\NotificationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class KomentarPermintaanController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }
    public function index(Request $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('view', $permintaan);

        $perPage = min(max((int) $request->input('per_page', 20), 1), 50);
        $page = max((int) $request->input('page', 1), 1);

        $paginator = QueryBuilder::for($permintaan->komentar()->with('user'), $request)
            ->allowedFilters(
                AllowedFilter::callback('search', function (Builder $query, mixed $value) {
                    $term = is_array($value) ? trim(implode(',', $value)) : trim((string) $value);
                    if ($term === '') {
                        return;
                    }

                    $query->where('pesan', 'like', "%{$term}%");
                }),
            )
            ->allowedSorts('created_at')
            ->defaultSort('created_at')
            ->orderBy('id')
            ->paginate($perPage, ['*'], 'page', $page);

        return $this->paginated($paginator, KomentarPermintaanResource::class, 'Daftar komentar permintaan berhasil diambil');
    }

    public function store(StoreKomentarPermintaanRequest $request, Permintaan $permintaan): JsonResponse
    {
        Gate::authorize('view', $permintaan);

        $sender = $request->user();

        $komentar = DB::transaction(function () use ($permintaan, $sender, $request) {
            $item = KomentarPermintaan::create([
                'permintaan_id' => $permintaan->id,
                'user_id' => $sender->id,
                'pesan' => trim($request->validated('pesan')),
            ]);

            DB::afterCommit(function () use ($permintaan, $item, $sender) {
                $this->notificationService->notifyKomentarCreated($permintaan, $item, $sender);
            });

            return $item->load('user');
        });

        return $this->created(new KomentarPermintaanResource($komentar), 'Komentar berhasil dikirim');
    }
}
