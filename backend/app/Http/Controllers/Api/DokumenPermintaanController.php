<?php

namespace App\Http\Controllers\Api;

use App\Enums\StatusPermintaan;
use App\Http\Controllers\Controller;
use App\Models\Permintaan;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class DokumenPermintaanController extends Controller
{
    public function tandaTerima(Request $request, Permintaan $permintaan): Response
    {
        Gate::authorize('view', $permintaan);

        $permintaan->load(['perangkatDaerah', 'pemohon', 'lampiran']);

        $pdf = Pdf::loadView('pdf.tanda-terima', [
            'permintaan' => $permintaan,
            'dicetakPada' => now('Asia/Jakarta')->format('d/m/Y H:i'),
        ])->setPaper('a4', 'portrait');

        return $this->sendPdf($pdf->output(), "tanda-terima-{$permintaan->nomor}.pdf", $request->boolean('inline'));
    }

    public function beritaAcara(Request $request, Permintaan $permintaan): Response|JsonResponse
    {
        Gate::authorize('view', $permintaan);

        // catatan: berita acara hanya boleh dicetak kalau status sudah selesai
        if ($permintaan->status !== StatusPermintaan::Selesai) {
            return $this->fail(
                "Berita acara penyelesaian hanya tersedia untuk permintaan yang sudah berstatus 'selesai'.",
                409
            );
        }

        $permintaan->load([
            'perangkatDaerah',
            'pemohon',
            'developer',
            'riwayatStatus' => fn ($q) => $q->with('user')->orderBy('waktu')->orderBy('id'),
        ]);

        $pdf = Pdf::loadView('pdf.berita-acara', [
            'permintaan' => $permintaan,
            'dicetakPada' => now('Asia/Jakarta')->format('d/m/Y H:i'),
        ])->setPaper('a4', 'portrait');

        return $this->sendPdf($pdf->output(), "berita-acara-{$permintaan->nomor}.pdf", $request->boolean('inline'));
    }

    private function sendPdf(string $content, string $filename, bool $inline): Response
    {
        $disposition = $inline ? 'inline' : 'attachment';

        return response($content, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "{$disposition}; filename=\"{$filename}\"",
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
