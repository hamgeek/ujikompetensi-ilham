<?php

namespace App\Services;

use App\Enums\PeranUser;
use App\Enums\StatusPermintaan;
use App\Exceptions\ApiException;
use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PermintaanService
{
    public function paginateForUser(User $user, array $params = []): LengthAwarePaginator
    {
        $perPage = min(max((int) ($params['per_page'] ?? 10), 1), 50);
        $page = max((int) ($params['page'] ?? 1), 1);

        $query = Permintaan::with('perangkatDaerah')->forUser($user);

        if (! empty($params['status'])) {
            $query->where('status', $params['status']);
        }
        if (! empty($params['prioritas'])) {
            $query->where('prioritas', $params['prioritas']);
        }
        if (! empty($params['jenis'])) {
            $query->where('jenis', $params['jenis']);
        }
        if ($user->peran === PeranUser::Admin && ! empty($params['perangkat_daerah_id'])) {
            $query->where('perangkat_daerah_id', $params['perangkat_daerah_id']);
        }
        if (! empty($params['search'])) {
            $term = trim($params['search']);
            $query->where(function ($q) use ($term) {
                $q->where('nomor', 'like', "%{$term}%")
                    ->orWhere('judul', 'like', "%{$term}%");
            });
        }

        return $query->orderByDesc('updated_at')->orderByDesc('id')->paginate($perPage, ['*'], 'page', $page);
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

    public function create(User $operator, array $data): Permintaan
    {
        if (! $operator->perangkat_daerah_id) {
            throw new ApiException('Akun operator belum terhubung dengan perangkat daerah.', 409);
        }

        return DB::transaction(function () use ($operator, $data) {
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

            return $permintaan->load('perangkatDaerah');
        });
    }

    public function update(Permintaan $permintaan, array $data): Permintaan
    {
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
        $permintaan->delete();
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
