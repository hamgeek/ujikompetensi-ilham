<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Berita Acara Penyelesaian - {{ $permintaan->nomor }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1f2937; line-height: 1.5; }
        .header { text-align: center; border-bottom: 2px solid #111827; padding-bottom: 10px; margin-bottom: 18px; }
        .header h1 { margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
        .header h2 { margin: 2px 0; font-size: 13px; text-transform: uppercase; }
        .header p { margin: 2px 0 0; font-size: 10px; color: #4b5563; }
        .doc-title { text-align: center; margin-bottom: 16px; }
        .doc-title h3 { margin: 0; font-size: 13px; text-decoration: underline; text-transform: uppercase; }
        .doc-title p { margin: 4px 0 0; font-size: 11px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        th, td { padding: 6px 8px; vertical-align: top; border: 1px solid #d1d5db; }
        th { background-color: #f3f4f6; text-align: left; font-weight: bold; }
        td.label { width: 32%; background-color: #f3f4f6; font-weight: bold; }
        .section-title { font-size: 11px; font-weight: bold; margin: 14px 0 6px; text-transform: uppercase; }
        .box { border: 1px solid #d1d5db; padding: 10px; background-color: #fafafa; margin-bottom: 14px; }
        .footer { margin-top: 24px; font-size: 10px; color: #4b5563; border-top: 1px dashed #9ca3af; padding-top: 8px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Pemerintah Kabupaten Nusantara Jaya</h1>
        <h2>Dinas Komunikasi dan Informatika (Diskominfo)</h2>
        <p>Jl. Merdeka Raya No. 10, Pusat Pemerintahan Kabupaten Nusantara Jaya</p>
    </div>

    <div class="doc-title">
        <h3>Berita Acara Penyelesaian Pengembangan Aplikasi</h3>
        <p>Nomor Permintaan: {{ $permintaan->nomor }}</p>
    </div>

    <table>
        <tr>
            <td class="label">Perangkat Daerah Pemohon</td>
            <td>{{ $permintaan->perangkatDaerah->nama }} ({{ $permintaan->perangkatDaerah->kode }})</td>
        </tr>
        <tr>
            <td class="label">Pemohon</td>
            <td>{{ $permintaan->pemohon->name }} ({{ $permintaan->pemohon->username }})</td>
        </tr>
        <tr>
            <td class="label">Developer Penanggung Jawab</td>
            <td>{{ $permintaan->developer?->name ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Judul Permintaan</td>
            <td>{{ $permintaan->judul }}</td>
        </tr>
        <tr>
            <td class="label">Jenis & Prioritas</td>
            <td>{{ $permintaan->jenis->label() }} / {{ $permintaan->prioritas?->label() ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Target Penyelesaian</td>
            <td>{{ $permintaan->target_tanggal->format('d/m/Y') }}</td>
        </tr>
        <tr>
            <td class="label">Waktu Verifikasi (WIB)</td>
            <td>{{ $permintaan->verified_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i') ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Waktu Disetujui (WIB)</td>
            <td>{{ $permintaan->approved_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i') ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Waktu Mulai Dikerjakan (WIB)</td>
            <td>{{ $permintaan->started_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i') ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Waktu Selesai (WIB)</td>
            <td>{{ $permintaan->completed_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i') ?? '-' }}</td>
        </tr>
    </table>

    <div class="section-title">Catatan Penyelesaian</div>
    <div class="box">{{ $permintaan->catatan_penyelesaian ?? '-' }}</div>

    <div class="section-title">Lini Masa Riwayat Status (Audit Trail)</div>
    <table>
        <thead>
            <tr>
                <th style="width: 18%;">Waktu (WIB)</th>
                <th style="width: 24%;">Perubahan Status</th>
                <th style="width: 22%;">Pelaku</th>
                <th>Catatan</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($permintaan->riwayatStatus as $riwayat)
                <tr>
                    <td>{{ $riwayat->waktu->timezone('Asia/Jakarta')->format('d/m/Y H:i') }}</td>
                    <td>{{ $riwayat->status_dari?->label() ?? 'Baru' }} &rarr; {{ $riwayat->status_ke->label() }}</td>
                    <td>{{ $riwayat->user->name }} ({{ $riwayat->user->peran->value }})</td>
                    <td>{{ $riwayat->catatan ?? '-' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Dokumen ini diterbitkan secara elektronik oleh Sistem Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah pada {{ $dicetakPada }} WIB.
    </div>
</body>
</html>
