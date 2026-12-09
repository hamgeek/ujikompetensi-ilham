<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Tanda Terima Pengajuan - {{ $permintaan->nomor }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1f2937; line-height: 1.5; }
        .header { text-align: center; border-bottom: 2px solid #111827; padding-bottom: 10px; margin-bottom: 18px; }
        .header h1 { margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
        .header h2 { margin: 2px 0; font-size: 13px; text-transform: uppercase; }
        .header p { margin: 2px 0 0; font-size: 10px; color: #4b5563; }
        .doc-title { text-align: center; margin-bottom: 16px; }
        .doc-title h3 { margin: 0; font-size: 13px; text-decoration: underline; text-transform: uppercase; }
        .doc-title p { margin: 4px 0 0; font-size: 11px; font-weight: bold; }
        table.meta { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        table.meta td { padding: 6px 8px; vertical-align: top; border: 1px solid #d1d5db; }
        table.meta td.label { width: 32%; background-color: #f3f4f6; font-weight: bold; }
        .section-title { font-size: 11px; font-weight: bold; margin: 14px 0 6px; text-transform: uppercase; }
        .box { border: 1px solid #d1d5db; padding: 10px; background-color: #fafafa; margin-bottom: 14px; }
        ul.attachments { margin: 0; padding-left: 18px; }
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
        <h3>Tanda Terima Pengajuan Permintaan Aplikasi</h3>
        <p>Nomor: {{ $permintaan->nomor }}</p>
    </div>

    <table class="meta">
        <tr>
            <td class="label">Nomor Permintaan</td>
            <td>{{ $permintaan->nomor }}</td>
        </tr>
        <tr>
            <td class="label">Tanggal Pengajuan (WIB)</td>
            <td>{{ $permintaan->created_at?->timezone('Asia/Jakarta')->format('d/m/Y H:i') }} WIB</td>
        </tr>
        <tr>
            <td class="label">Perangkat Daerah Pemohon</td>
            <td>{{ $permintaan->perangkatDaerah->nama }} ({{ $permintaan->perangkatDaerah->kode }})</td>
        </tr>
        <tr>
            <td class="label">Nama Pemohon</td>
            <td>{{ $permintaan->pemohon->name }} ({{ $permintaan->pemohon->username }})</td>
        </tr>
        <tr>
            <td class="label">Judul Permintaan</td>
            <td>{{ $permintaan->judul }}</td>
        </tr>
        <tr>
            <td class="label">Jenis Permintaan</td>
            <td>{{ $permintaan->jenis->label() }}</td>
        </tr>
        <tr>
            <td class="label">Target Penyelesaian</td>
            <td>{{ $permintaan->target_tanggal->format('d/m/Y') }}</td>
        </tr>
        <tr>
            <td class="label">Status Saat Ini</td>
            <td>{{ $permintaan->status->label() }}</td>
        </tr>
    </table>

    <div class="section-title">Deskripsi Kebutuhan</div>
    <div class="box">{{ $permintaan->deskripsi }}</div>

    <div class="section-title">Lampiran Pendukung</div>
    <div class="box">
        @if ($permintaan->lampiran->isEmpty())
            <span>Tidak ada lampiran pendukung.</span>
        @else
            <ul class="attachments">
                @foreach ($permintaan->lampiran as $file)
                    <li>{{ $file->nama_file }} ({{ $file->tipe }}, {{ number_format($file->ukuran / 1024, 1) }} KB)</li>
                @endforeach
            </ul>
        @endif
    </div>

    <div class="footer">
        Dokumen ini diterbitkan secara elektronik oleh Sistem Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah pada {{ $dicetakPada }} WIB.
    </div>
</body>
</html>
