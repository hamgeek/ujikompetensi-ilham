<?php

namespace App\Services;

use App\Enums\PeranUser;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use App\Exceptions\ApiException;
use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class PermintaanService
{
    protected LampiranService $lampiranService;

    protected NotificationService $notificationService;

    public function __construct(LampiranService $lampiranService, NotificationService $notificationService)
    {
        $this->lampiranService = $lampiranService;
        $this->notificationService = $notificationService;
    }
    public function paginateForUser(User $user, array $params = []): LengthAwarePaginator
    {
        $perPage = min(max((int) ($params['per_page'] ?? 10), 1), 50);
        $page = max((int) ($params['page'] ?? 1), 1);

        $baseQuery = Permintaan::with('perangkatDaerah')->forUser($user);
        $queryRequest = Request::create('/', 'GET', $params);

        return QueryBuilder::for($baseQuery, $queryRequest)
            ->allowedFilters(
                AllowedFilter::exact('status'),
                AllowedFilter::exact('prioritas'),
                AllowedFilter::exact('jenis'),
                AllowedFilter::callback('perangkat_daerah_id', function (Builder $query, mixed $value) use ($user) {
                    if ($user->peran === PeranUser::Admin && is_string($value) && $value !== '') {
                        $query->where('perangkat_daerah_id', $value);
                    }
                }),
                AllowedFilter::callback('search', function (Builder $query, mixed $value) {
                    $term = is_array($value) ? trim(implode(',', $value)) : trim((string) $value);
                    if ($term === '') {
                        return;
                    }

                    $query->where(function (Builder $sub) use ($term) {
                        $sub->where('nomor', 'like', "%{$term}%")
                            ->orWhere('judul', 'like', "%{$term}%");
                    });
                }),
            )
            ->allowedSorts('created_at', 'updated_at', 'target_tanggal', 'nomor', 'status', 'prioritas')
            ->defaultSort('-updated_at')
            ->orderByDesc('id')
            ->paginate($perPage, ['*'], 'page', $page);
    }

    public function loadDetail(Permintaan $permintaan): Permintaan
    {
        return $permintaan->load([
            'perangkatDaerah',
            'pemohon',
            'developer',
            'lampiran',
            'riwayatStatus' => fn ($q) => $q->with('user')->orderBy('waktu')->orderBy('id'),
        ]);
    }

    public function create(User $operator, array $data, ?UploadedFile $lampiran = null): Permintaan
    {
        if (! $operator->perangkat_daerah_id) {
            throw new ApiException('Akun operator belum terhubung dengan perangkat daerah.', 409);
        }

        return DB::transaction(function () use ($operator, $data, $lampiran) {
            $now = now('Asia/Jakarta');
            $nomor = $this->generateNextNomor($now->year);

            $permintaan = Permintaan::create([
                'nomor' => $nomor,
                'judul' => $data['judul'],
                'jenis' => $data['jenis'],
                'deskripsi' => $data['deskripsi'],
                'target_tanggal' => $data['target_tanggal'],
                'status' => StatusPermintaan::Diajukan,
                'perangkat_daerah_id' => $operator->perangkat_daerah_id,
                'pemohon_id' => $operator->id,
            ]);

            RiwayatStatus::create([
                'permintaan_id' => $permintaan->id,
                'status_dari' => null,
                'status_ke' => StatusPermintaan::Diajukan,
                'user_id' => $operator->id,
                'catatan' => 'Permintaan diajukan oleh operator perangkat daerah.',
                'waktu' => $now,
            ]);

            if ($lampiran) {
                $this->lampiranService->upload($permintaan, $operator, $lampiran, false);
            }

            $created = $permintaan->load('perangkatDaerah');

            DB::afterCommit(function () use ($created, $operator) {
                $this->notificationService->notifyPermintaanCreated($created, $operator);
            });

            return $created;
        });
    }

    public function update(Permintaan $permintaan, array $data): Permintaan
    {
        if ($permintaan->status !== StatusPermintaan::Diajukan) {
            throw new ApiException(
                "Permintaan tidak dapat diubah karena statusnya sudah '{$permintaan->status->value}'.",
                409
            );
        }

        $permintaan->update([
            'judul' => $data['judul'],
            'jenis' => $data['jenis'],
            'deskripsi' => $data['deskripsi'],
            'target_tanggal' => $data['target_tanggal'],
        ]);

        return $permintaan->refresh()->load('perangkatDaerah');
    }

    public function delete(Permintaan $permintaan): void
    {
        if ($permintaan->status !== StatusPermintaan::Diajukan) {
            throw new ApiException(
                "Permintaan tidak dapat dihapus karena statusnya sudah '{$permintaan->status->value}'.",
                409
            );
        }

        $permintaan->delete();
    }

    public function transitionStatus(Permintaan $permintaan, User $actor, array $data): Permintaan
    {
        $from = $permintaan->status;
        $to = StatusPermintaan::from($data['status']);

        if (! $from->canTransitionTo($to)) {
            $allowed = array_map(fn ($s) => $s->value, $from->allowedTransitions());

            $hint = count($allowed) > 0
                ? "Status '{$from->value}' hanya dapat diubah ke '".implode("' atau '", $allowed)."'."
                : "Status '{$from->value}' merupakan status final dan tidak dapat diubah lagi.";

            throw new ApiException(
                "Perpindahan status dari '{$from->value}' ke '{$to->value}' tidak diizinkan.",
                422,
                ['status' => [$hint]]
            );
        }

        $this->checkRoleForTargetStatus($actor, $permintaan, $to);

        return DB::transaction(function () use ($permintaan, $actor, $from, $to, $data) {
            $now = now('Asia/Jakarta');
            $update = ['status' => $to];
            $catatan = isset($data['catatan']) && trim((string) $data['catatan']) !== ''
                ? trim($data['catatan'])
                : null;

            if ($to === StatusPermintaan::Diverifikasi) {
                $update['verified_by'] = $actor->id;
                $update['verified_at'] = $now;
            } elseif ($to === StatusPermintaan::Ditolak) {
                $update['verified_by'] = $actor->id;
                $update['verified_at'] = $now;
                $update['alasan_penolakan'] = $catatan;
            } elseif ($to === StatusPermintaan::Disetujui) {
                $update['prioritas'] = PrioritasPermintaan::from($data['prioritas']);
                $update['developer_id'] = $data['developer_id'];
                $update['approved_at'] = $now;
            } elseif ($to === StatusPermintaan::Dikerjakan) {
                $update['started_at'] = $now;
            } elseif ($to === StatusPermintaan::Selesai) {
                $update['catatan_penyelesaian'] = $catatan;
                $update['completed_at'] = $now;
            }

            $permintaan->update($update);

            RiwayatStatus::create([
                'permintaan_id' => $permintaan->id,
                'status_dari' => $from,
                'status_ke' => $to,
                'user_id' => $actor->id,
                'catatan' => $catatan,
                'waktu' => $now,
            ]);

            $refreshed = $permintaan->refresh();

            DB::afterCommit(function () use ($refreshed, $actor) {
                $this->notificationService->notifyStatusChanged($refreshed, $actor);
            });

            return $refreshed;
        });
    }

    public function storeProgres(Permintaan $permintaan, User $developer, string $catatan): RiwayatStatus
    {
        if ($permintaan->status !== StatusPermintaan::Dikerjakan) {
            throw new ApiException(
                "Catatan progres hanya dapat ditambahkan ketika status permintaan adalah 'dikerjakan'.",
                409
            );
        }

        return DB::transaction(function () use ($permintaan, $developer, $catatan) {
            $riwayat = RiwayatStatus::create([
                'permintaan_id' => $permintaan->id,
                'status_dari' => StatusPermintaan::Dikerjakan,
                'status_ke' => StatusPermintaan::Dikerjakan,
                'user_id' => $developer->id,
                'catatan' => trim($catatan),
                'waktu' => now('Asia/Jakarta'),
            ]);

            $permintaan->touch();

            DB::afterCommit(function () use ($permintaan, $developer) {
                $this->notificationService->notifyProgresAdded($permintaan, $developer);
            });

            return $riwayat->load('user');
        });
    }

    public function listRiwayat(Permintaan $permintaan): Collection
    {
        return $permintaan->riwayatStatus()
            ->with('user')
            ->orderBy('waktu')
            ->orderBy('id')
            ->get();
    }

    private function checkRoleForTargetStatus(User $actor, Permintaan $permintaan, StatusPermintaan $target): void
    {
        $adminOnly = [
            StatusPermintaan::Diverifikasi,
            StatusPermintaan::Ditolak,
            StatusPermintaan::Disetujui,
        ];

        $devOnly = [
            StatusPermintaan::Dikerjakan,
            StatusPermintaan::Selesai,
        ];

        if (in_array($target, $adminOnly, true) && $actor->peran !== PeranUser::Admin) {
            throw new AuthorizationException("Hanya Admin Diskominfo yang berwenang mengubah status ke '{$target->value}'.");
        }

        if (in_array($target, $devOnly, true)) {
            if ($actor->peran !== PeranUser::Developer || $permintaan->developer_id !== $actor->id) {
                throw new AuthorizationException("Hanya Developer yang ditugaskan yang berwenang mengubah status ke '{$target->value}'.");
            }
        }
    }

    // format nomor: REQ-2026-0001
    private function generateNextNomor(int $year): string
    {
        $prefix = "REQ-{$year}-";
        $latest = Permintaan::withTrashed()
            ->where('nomor', 'like', "{$prefix}%")
            ->lockForUpdate()
            ->orderByDesc('nomor')
            ->value('nomor');

        $next = 1;
        if (is_string($latest) && preg_match('/(\d+)$/', $latest, $matches) === 1) {
            $next = ((int) $matches[1]) + 1;
        }

        return sprintf('%s%04d', $prefix, $next);
    }
}
