<?php

namespace Database\Seeders;

use App\Enums\JenisPermintaan;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class PermintaanSeeder extends Seeder
{
    public function run(): void
    {
        $opds = PerangkatDaerah::query()->pluck('id', 'kode');
        $users = User::query()->pluck('id', 'username');

        $adminId = (string) $users->get('admin');
        $baseTime = CarbonImmutable::parse('2026-12-01 09:00:00', 'Asia/Jakarta');

        $records = [
            [
                'nomor' => 'REQ-2026-0001',
                'judul' => 'Aplikasi Pengaduan Warga Terpadu',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Dibutuhkan aplikasi layanan pengaduan warga berbasis web dengan pelacakan tiket dan laporan bulanan.',
                'target_tanggal' => '2027-02-15',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Diajukan,
                'prioritas' => null,
                'developer' => null,
            ],
            [
                'nomor' => 'REQ-2026-0002',
                'judul' => 'Perbaikan Ekspor Excel Data Aset',
                'jenis' => JenisPermintaan::PerbaikanBug,
                'deskripsi' => 'Tombol ekspor data inventaris aset ke format Excel menghasilkan kolom tanggal yang tidak sesuai format.',
                'target_tanggal' => '2027-01-20',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Diajukan,
                'prioritas' => null,
                'developer' => null,
            ],
            [
                'nomor' => 'REQ-2026-0003',
                'judul' => 'Pengembangan Modul Jadwal Musrenbang',
                'jenis' => JenisPermintaan::PengembanganFitur,
                'deskripsi' => 'Penambahan fitur kalender dan berita acara usulan Musrenbang tingkat kecamatan.',
                'target_tanggal' => '2027-02-28',
                'opd' => 'KEC-B',
                'pemohon' => 'operator.kecamatan',
                'status' => StatusPermintaan::Diajukan,
                'prioritas' => null,
                'developer' => null,
            ],
            [
                'nomor' => 'REQ-2026-0004',
                'judul' => 'Sistem Monitoring Bantuan Sosial',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Aplikasi pemantauan penyaluran bantuan sosial per kelurahan dengan rekap penerima manfaat.',
                'target_tanggal' => '2027-03-01',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Diverifikasi,
                'prioritas' => null,
                'developer' => null,
            ],
            [
                'nomor' => 'REQ-2026-0005',
                'judul' => 'Aplikasi Antrean Layanan Kecamatan',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Sistem antrean loket pelayanan administrasi kependudukan berbasis web di Kecamatan Contoh B.',
                'target_tanggal' => '2027-02-01',
                'opd' => 'KEC-B',
                'pemohon' => 'operator.kecamatan',
                'status' => StatusPermintaan::Diverifikasi,
                'prioritas' => null,
                'developer' => null,
            ],
            [
                'nomor' => 'REQ-2026-0006',
                'judul' => 'Pembuatan Aplikasi Media Sosial Internal',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Usulan pembuatan jejaring sosial internal khusus pegawai Dinas Contoh A.',
                'target_tanggal' => '2027-03-10',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Ditolak,
                'prioritas' => null,
                'developer' => null,
                'alasan_penolakan' => 'Kebutuhan komunikasi internal sudah terakomodasi pada portal kolaborasi resmi Pemerintah Kabupaten Nusantara Jaya.',
            ],
            [
                'nomor' => 'REQ-2026-0007',
                'judul' => 'Integrasi CCTV Pasar Tradisional',
                'jenis' => JenisPermintaan::PengembanganFitur,
                'deskripsi' => 'Integrasi aliran video kamera pengawas pasar tradisional ke dashboard pemantauan badan.',
                'target_tanggal' => '2027-03-15',
                'opd' => 'BADAN-C',
                'pemohon' => 'operator.badan',
                'status' => StatusPermintaan::Ditolak,
                'prioritas' => null,
                'developer' => null,
                'alasan_penolakan' => 'Belum melampirkan dokumen kajian teknis jaringan dan persetujuan alokasi bandwidth.',
            ],
            [
                'nomor' => 'REQ-2026-0008',
                'judul' => 'Dashboard Realisasi Retribusi Daerah',
                'jenis' => JenisPermintaan::PengembanganFitur,
                'deskripsi' => 'Menambahkan grafik realisasi penerimaan retribusi bulanan per unit pelaksana teknis.',
                'target_tanggal' => '2027-01-30',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Disetujui,
                'prioritas' => PrioritasPermintaan::Tinggi,
                'developer' => 'dev1',
            ],
            [
                'nomor' => 'REQ-2026-0009',
                'judul' => 'Perbaikan Login Portal Layanan Publik',
                'jenis' => JenisPermintaan::PerbaikanBug,
                'deskripsi' => 'Pengguna sering mengalami sesi berakhir mendadak saat mengakses formulir layanan kecamatan.',
                'target_tanggal' => '2027-01-18',
                'opd' => 'KEC-B',
                'pemohon' => 'operator.kecamatan',
                'status' => StatusPermintaan::Disetujui,
                'prioritas' => PrioritasPermintaan::Sedang,
                'developer' => 'dev2',
            ],
            [
                'nomor' => 'REQ-2026-0010',
                'judul' => 'Modul Pelaporan Kinerja Triwulan',
                'jenis' => JenisPermintaan::PengembanganFitur,
                'deskripsi' => 'Formulir pengisian capaian indikator kinerja utama triwulanan dengan rekap PDF otomatis.',
                'target_tanggal' => '2027-02-20',
                'opd' => 'BADAN-C',
                'pemohon' => 'operator.badan',
                'status' => StatusPermintaan::Disetujui,
                'prioritas' => PrioritasPermintaan::Rendah,
                'developer' => 'dev1',
            ],
            [
                'nomor' => 'REQ-2026-0011',
                'judul' => 'Sistem Informasi Perizinan Reklame',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Pencatatan izin pemasangan reklame, masa berlaku, dan notifikasi perpanjangan izin.',
                'target_tanggal' => '2027-01-25',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Dikerjakan,
                'prioritas' => PrioritasPermintaan::Tinggi,
                'developer' => 'dev1',
            ],
            [
                'nomor' => 'REQ-2026-0012',
                'judul' => 'Layanan Surat Keterangan Domisili Online',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Pengajuan dan verifikasi surat keterangan domisili warga secara daring di Kecamatan Contoh B.',
                'target_tanggal' => '2027-01-28',
                'opd' => 'KEC-B',
                'pemohon' => 'operator.kecamatan',
                'status' => StatusPermintaan::Dikerjakan,
                'prioritas' => PrioritasPermintaan::Tinggi,
                'developer' => 'dev2',
            ],
            [
                'nomor' => 'REQ-2026-0013',
                'judul' => 'Perbaikan Filter Tanggal Laporan Kas',
                'jenis' => JenisPermintaan::PerbaikanBug,
                'deskripsi' => 'Rentang tanggal akhir bulan pada laporan kas tidak menampilkan transaksi tanggal 31.',
                'target_tanggal' => '2027-01-12',
                'opd' => 'BADAN-C',
                'pemohon' => 'operator.badan',
                'status' => StatusPermintaan::Dikerjakan,
                'prioritas' => PrioritasPermintaan::Sedang,
                'developer' => 'dev1',
            ],
            [
                'nomor' => 'REQ-2026-0014',
                'judul' => 'Portal Data Terbuka Dinas Contoh A',
                'jenis' => JenisPermintaan::AplikasiBaru,
                'deskripsi' => 'Publikasi dataset statistik layanan publik dalam format CSV dan JSON untuk masyarakat.',
                'target_tanggal' => '2026-12-20',
                'opd' => 'DINAS-A',
                'pemohon' => 'operator.dinas',
                'status' => StatusPermintaan::Selesai,
                'prioritas' => PrioritasPermintaan::Sedang,
                'developer' => 'dev1',
                'catatan_penyelesaian' => 'Portal data terbuka telah lolos uji UAT bersama operator Dinas Contoh A dan siap digunakan.',
            ],
            [
                'nomor' => 'REQ-2026-0015',
                'judul' => 'Perbaikan Cetak Rekap Kependudukan',
                'jenis' => JenisPermintaan::PerbaikanBug,
                'deskripsi' => 'Tata letak tabel rekap kependudukan terpotong saat dicetak dalam ukuran kertas F4.',
                'target_tanggal' => '2026-12-15',
                'opd' => 'KEC-B',
                'pemohon' => 'operator.kecamatan',
                'status' => StatusPermintaan::Selesai,
                'prioritas' => PrioritasPermintaan::Rendah,
                'developer' => 'dev2',
                'catatan_penyelesaian' => 'Margin dan CSS cetak F4 telah diperbaiki serta diverifikasi langsung oleh operator Kecamatan Contoh B.',
            ],
        ];

        foreach ($records as $index => $item) {
            $t0 = $baseTime->addHours($index * 4);
            $pemohonId = (string) $users->get($item['pemohon']);
            $developerId = $item['developer'] !== null ? (string) $users->get($item['developer']) : null;
            $status = $item['status'];

            $verifiedAt = in_array($status, [
                StatusPermintaan::Diverifikasi,
                StatusPermintaan::Ditolak,
                StatusPermintaan::Disetujui,
                StatusPermintaan::Dikerjakan,
                StatusPermintaan::Selesai,
            ], true) ? $t0->addHours(3) : null;

            $approvedAt = in_array($status, [
                StatusPermintaan::Disetujui,
                StatusPermintaan::Dikerjakan,
                StatusPermintaan::Selesai,
            ], true) ? $t0->addHours(6) : null;

            $startedAt = in_array($status, [
                StatusPermintaan::Dikerjakan,
                StatusPermintaan::Selesai,
            ], true) ? $t0->addHours(10) : null;

            $completedAt = $status === StatusPermintaan::Selesai ? $t0->addHours(24) : null;

            $permintaan = Permintaan::query()->updateOrCreate(
                ['nomor' => $item['nomor']],
                [
                    'judul' => $item['judul'],
                    'jenis' => $item['jenis'],
                    'deskripsi' => $item['deskripsi'],
                    'target_tanggal' => $item['target_tanggal'],
                    'prioritas' => $item['prioritas'],
                    'status' => $status,
                    'perangkat_daerah_id' => (string) $opds->get($item['opd']),
                    'pemohon_id' => $pemohonId,
                    'developer_id' => $developerId,
                    'verified_by' => $verifiedAt !== null ? $adminId : null,
                    'alasan_penolakan' => $item['alasan_penolakan'] ?? null,
                    'catatan_penyelesaian' => $item['catatan_penyelesaian'] ?? null,
                    'verified_at' => $verifiedAt,
                    'approved_at' => $approvedAt,
                    'started_at' => $startedAt,
                    'completed_at' => $completedAt,
                ],
            );

            if ($permintaan->riwayatStatus()->exists()) {
                continue;
            }

            $historyEntries = [
                [
                    'status_dari' => null,
                    'status_ke' => StatusPermintaan::Diajukan,
                    'user_id' => $pemohonId,
                    'catatan' => 'Permintaan diajukan oleh operator perangkat daerah.',
                    'waktu' => $t0,
                ],
            ];

            if ($status === StatusPermintaan::Ditolak) {
                $historyEntries[] = [
                    'status_dari' => StatusPermintaan::Diajukan,
                    'status_ke' => StatusPermintaan::Ditolak,
                    'user_id' => $adminId,
                    'catatan' => $item['alasan_penolakan'] ?? 'Permintaan ditolak.',
                    'waktu' => $verifiedAt,
                ];
            } elseif ($verifiedAt !== null) {
                $historyEntries[] = [
                    'status_dari' => StatusPermintaan::Diajukan,
                    'status_ke' => StatusPermintaan::Diverifikasi,
                    'user_id' => $adminId,
                    'catatan' => 'Dokumen kebutuhan telah diverifikasi oleh Admin Diskominfo.',
                    'waktu' => $verifiedAt,
                ];
            }

            if ($approvedAt !== null && $item['prioritas'] instanceof PrioritasPermintaan) {
                $historyEntries[] = [
                    'status_dari' => StatusPermintaan::Diverifikasi,
                    'status_ke' => StatusPermintaan::Disetujui,
                    'user_id' => $adminId,
                    'catatan' => "Disetujui dengan prioritas {$item['prioritas']->value} dan ditugaskan ke developer.",
                    'waktu' => $approvedAt,
                ];
            }

            if ($startedAt !== null && $developerId !== null) {
                $historyEntries[] = [
                    'status_dari' => StatusPermintaan::Disetujui,
                    'status_ke' => StatusPermintaan::Dikerjakan,
                    'user_id' => $developerId,
                    'catatan' => 'Pengerjaan teknis dimulai oleh developer.',
                    'waktu' => $startedAt,
                ];

                $historyEntries[] = [
                    'status_dari' => StatusPermintaan::Dikerjakan,
                    'status_ke' => StatusPermintaan::Dikerjakan,
                    'user_id' => $developerId,
                    'catatan' => 'Progres pengerjaan mencapai 65%, sedang tahap integrasi dan pengujian modul utama.',
                    'waktu' => $startedAt->addHours(5),
                ];
            }

            if ($completedAt !== null && $developerId !== null) {
                $historyEntries[] = [
                    'status_dari' => StatusPermintaan::Dikerjakan,
                    'status_ke' => StatusPermintaan::Selesai,
                    'user_id' => $developerId,
                    'catatan' => $item['catatan_penyelesaian'] ?? 'Permintaan selesai dikerjakan.',
                    'waktu' => $completedAt,
                ];
            }

            foreach ($historyEntries as $entry) {
                RiwayatStatus::query()->create([
                    'permintaan_id' => $permintaan->id,
                    ...$entry,
                ]);
            }
        }
    }
}
