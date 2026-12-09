<?php

namespace App\Http\Controllers\Api;

use App\Enums\PeranUser;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use App\Http\Controllers\Controller;
use App\Models\Permintaan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();

        $perStatus = [];
        foreach (StatusPermintaan::cases() as $status) {
            $perStatus[$status->value] = 0;
        }

        $statusRows = Permintaan::forUser($user)
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->get();

        foreach ($statusRows as $row) {
            $perStatus[$row->status->value] = (int) $row->total;
        }

        $totalPermintaan = array_sum($perStatus);

        // developer dan operator cuma butuh total & rekap status
        if ($user->peran !== PeranUser::Admin) {
            return $this->ok([
                'total_permintaan' => $totalPermintaan,
                'per_status' => $perStatus,
                'per_prioritas' => null,
                'per_perangkat_daerah' => null,
            ], 'Ringkasan dashboard berhasil diambil');
        }

        $perPrioritas = [];
        foreach (PrioritasPermintaan::cases() as $prio) {
            $perPrioritas[$prio->value] = 0;
        }
        $perPrioritas['belum_ditetapkan'] = 0;

        $prioRows = Permintaan::select('prioritas', DB::raw('COUNT(*) as total'))
            ->groupBy('prioritas')
            ->get();

        foreach ($prioRows as $row) {
            $key = $row->prioritas ? $row->prioritas->value : 'belum_ditetapkan';
            $perPrioritas[$key] = (int) $row->total;
        }

        $opdRows = DB::table('permintaan')
            ->join('perangkat_daerah', 'permintaan.perangkat_daerah_id', '=', 'perangkat_daerah.id')
            ->whereNull('permintaan.deleted_at')
            ->select(
                'perangkat_daerah.id as perangkat_daerah_id',
                'perangkat_daerah.kode',
                'perangkat_daerah.nama',
                DB::raw('COUNT(permintaan.id) as total')
            )
            ->groupBy('perangkat_daerah.id', 'perangkat_daerah.kode', 'perangkat_daerah.nama')
            ->orderByDesc('total')
            ->orderBy('perangkat_daerah.nama')
            ->get();

        $perOpd = [];
        foreach ($opdRows as $row) {
            $perOpd[] = [
                'perangkat_daerah_id' => (string) $row->perangkat_daerah_id,
                'kode' => (string) $row->kode,
                'nama' => (string) $row->nama,
                'total' => (int) $row->total,
            ];
        }

        return $this->ok([
            'total_permintaan' => $totalPermintaan,
            'per_status' => $perStatus,
            'per_prioritas' => $perPrioritas,
            'per_perangkat_daerah' => $perOpd,
        ], 'Ringkasan dashboard berhasil diambil');
    }
}
