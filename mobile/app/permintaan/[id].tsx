import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { JenisBadge, PrioritasBadge, StatusBadge } from '@/components/Badges';
import { ErrorState, LoadingState } from '@/components/StateView';
import { getApiErrorMessage } from '@/lib/api';
import { downloadAuthFile, openOrShareFile } from '@/lib/download';
import {
  formatDate,
  formatDateTimeWib,
  formatFileSize,
  PERAN_LABEL,
  STATUS_CONFIG,
} from '@/lib/format';
import { useCreateKomentar, useKomentarList, usePermintaanDetail } from '@/queries/hooks';
import type { LampiranItem } from '@/types/api';

function notifyError(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${message}`);
    return;
  }
  Alert.alert(title, message);
}

export default function PermintaanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const permintaanId = typeof id === 'string' ? id : '';

  const detailQuery = usePermintaanDetail(permintaanId);
  const komentarQuery = useKomentarList(permintaanId);
  const createKomentar = useCreateKomentar(permintaanId);

  const [pesan, setPesan] = useState('');
  const [komentarError, setKomentarError] = useState<string | null>(null);
  const [busyFileKey, setBusyFileKey] = useState<string | null>(null);

  const [imagePreview, setImagePreview] = useState<{
    uri: string;
    title: string;
    mimeType: string;
  } | null>(null);

  const detail = detailQuery.data;
  const komentarList = komentarQuery.data ?? [];
  const isRefreshing = detailQuery.isRefetching || komentarQuery.isRefetching;

  const handleRefresh = () => {
    void detailQuery.refetch();
    void komentarQuery.refetch();
  };

  const handleOpenPdf = async (kind: 'tanda-terima' | 'berita-acara') => {
    if (!detail) return;
    if (kind === 'berita-acara' && detail.status !== 'selesai') {
      notifyError('Belum Tersedia', 'Berita Acara Penyelesaian hanya dapat diunduh setelah status Selesai.');
      return;
    }

    const key = `pdf-${kind}`;
    setBusyFileKey(key);
    try {
      const title =
        kind === 'tanda-terima'
          ? `Tanda Terima ${detail.nomor}`
          : `Berita Acara ${detail.nomor}`;
      const fileName = `${kind}-${detail.nomor}.pdf`;
      await openOrShareFile({
        apiPath: `/api/permintaan/${detail.id}/${kind}`,
        fileName,
        mimeType: 'application/pdf',
        title,
        preferPreview: true,
      });
    } catch (err) {
      notifyError('Gagal Membuka Dokumen', getApiErrorMessage(err, 'Tidak dapat mengunduh dokumen PDF.'));
    } finally {
      setBusyFileKey(null);
    }
  };

  const handlePreviewLampiran = async (item: LampiranItem) => {
    const key = `preview-${item.id}`;
    setBusyFileKey(key);
    try {
      if (item.tipe.startsWith('image/')) {
        const { uri } = await downloadAuthFile(
          `/api/lampiran/${item.id}/download?inline=1`,
          item.nama_file
        );
        setImagePreview({ uri, title: item.nama_file, mimeType: item.tipe });
      } else {
        await openOrShareFile({
          apiPath: `/api/lampiran/${item.id}/download?inline=1`,
          fileName: item.nama_file,
          mimeType: item.tipe || 'application/pdf',
          title: item.nama_file,
          preferPreview: true,
        });
      }
    } catch (err) {
      notifyError('Gagal Pratinjau', getApiErrorMessage(err, 'Tidak dapat memuat pratinjau lampiran.'));
    } finally {
      setBusyFileKey(null);
    }
  };

  const handleDownloadLampiran = async (item: LampiranItem) => {
    const key = `download-${item.id}`;
    setBusyFileKey(key);
    try {
      await openOrShareFile({
        apiPath: `/api/lampiran/${item.id}/download`,
        fileName: item.nama_file,
        mimeType: item.tipe || 'application/octet-stream',
        title: item.nama_file,
        preferPreview: false,
      });
    } catch (err) {
      notifyError('Gagal Mengunduh', getApiErrorMessage(err, 'Tidak dapat mengunduh lampiran.'));
    } finally {
      setBusyFileKey(null);
    }
  };

  const handleSendKomentar = () => {
    setKomentarError(null);
    const trimmed = pesan.trim();
    if (!trimmed) {
      setKomentarError('Pesan komentar tidak boleh kosong.');
      return;
    }

    createKomentar.mutate(trimmed, {
      onSuccess: () => {
        setPesan('');
      },
      onError: (err) => {
        setKomentarError(getApiErrorMessage(err, 'Gagal mengirim komentar.'));
      },
    });
  };

  if (detailQuery.isLoading && !detail) {
    return <LoadingState message="Memuat detail permintaan..." />;
  }

  if (detailQuery.isError || !detail) {
    return (
      <View className="flex-1 bg-slate-50 p-4">
        <ErrorState
          message={getApiErrorMessage(detailQuery.error, 'Data permintaan tidak ditemukan atau Anda tidak memiliki akses.')}
          onRetry={handleRefresh}
        />
      </View>
    );
  }

  const canDownloadBeritaAcara = detail.status === 'selesai';

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 36 }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#465fff" />
        }
        keyboardShouldPersistTaps="handled"
      >
        {/* Kartu Ringkasan Utama */}
        <View className="rounded-2xl border border-slate-200 bg-white p-4">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-xs font-bold text-brand-600">{detail.nomor}</Text>
            <StatusBadge status={detail.status} />
          </View>

          <Text className="mt-2 text-lg font-bold leading-6 text-slate-900">{detail.judul}</Text>

          <View className="mt-3 flex-row flex-wrap gap-2">
            <JenisBadge jenis={detail.jenis} />
            <PrioritasBadge prioritas={detail.prioritas} />
          </View>

          <View className="mt-4 gap-2 border-t border-slate-100 pt-3.5">
            <InfoRow
              label="Perangkat Daerah"
              value={
                detail.perangkat_daerah_detail
                  ? `${detail.perangkat_daerah_detail.nama} (${detail.perangkat_daerah_detail.kode})`
                  : detail.perangkat_daerah || '-'
              }
            />
            <InfoRow
              label="Pemohon"
              value={
                detail.pemohon ? `${detail.pemohon.name} (@${detail.pemohon.username})` : '-'
              }
            />
            <InfoRow
              label="Developer"
              value={
                detail.developer
                  ? `${detail.developer.name} (@${detail.developer.username})`
                  : 'Belum ditugaskan'
              }
            />
            <InfoRow label="Target Selesai" value={formatDate(detail.target_tanggal)} />
            <InfoRow label="Diajukan" value={formatDateTimeWib(detail.created_at)} />
          </View>

          <View className="mt-4 border-t border-slate-100 pt-3.5">
            <Text className="text-xs font-semibold text-slate-500">Deskripsi Kebutuhan</Text>
            <Text className="mt-1.5 text-sm leading-6 text-slate-800">{detail.deskripsi}</Text>
          </View>

          {detail.alasan_penolakan ? (
            <View className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
              <Text className="text-xs font-bold text-rose-800">Alasan Penolakan</Text>
              <Text className="mt-1 text-xs leading-5 text-rose-700">
                {detail.alasan_penolakan}
              </Text>
            </View>
          ) : null}

          {detail.catatan_penyelesaian ? (
            <View className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
              <Text className="text-xs font-bold text-emerald-800">Catatan Penyelesaian</Text>
              <Text className="mt-1 text-xs leading-5 text-emerald-700">
                {detail.catatan_penyelesaian}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Dokumen Resmi PDF */}
        <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-sm font-bold text-slate-900">Dokumen Resmi (PDF)</Text>
          <Text className="mt-0.5 text-xs text-slate-500">
            Unduh atau pratinjau Tanda Terima dan Berita Acara Penyelesaian.
          </Text>

          <View className="mt-3 gap-2.5">
            <Pressable
              onPress={() => void handleOpenPdf('tanda-terima')}
              disabled={busyFileKey !== null}
              className="flex-row items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-3 active:bg-brand-100"
            >
              <View className="flex-1 flex-row items-center pr-2">
                <Ionicons name="document-text-outline" size={20} color="#465fff" />
                <View className="ml-2.5 flex-1">
                  <Text className="text-xs font-bold text-brand-700">
                    Tanda Terima Pengajuan (PDF)
                  </Text>
                  <Text className="text-[11px] text-brand-600/80">
                    Bukti resmi pencatatan permintaan
                  </Text>
                </View>
              </View>
              {busyFileKey === 'pdf-tanda-terima' ? (
                <ActivityIndicator size="small" color="#465fff" />
              ) : (
                <Ionicons name="download-outline" size={18} color="#465fff" />
              )}
            </Pressable>

            <Pressable
              onPress={() => void handleOpenPdf('berita-acara')}
              disabled={!canDownloadBeritaAcara || busyFileKey !== null}
              className={`flex-row items-center justify-between rounded-xl border px-3.5 py-3 ${
                canDownloadBeritaAcara
                  ? 'border-emerald-200 bg-emerald-50 active:bg-emerald-100'
                  : 'border-slate-200 bg-slate-50 opacity-70'
              }`}
            >
              <View className="flex-1 flex-row items-center pr-2">
                <Ionicons
                  name="checkmark-done-circle-outline"
                  size={20}
                  color={canDownloadBeritaAcara ? '#059669' : '#94a3b8'}
                />
                <View className="ml-2.5 flex-1">
                  <Text
                    className={`text-xs font-bold ${
                      canDownloadBeritaAcara ? 'text-emerald-800' : 'text-slate-500'
                    }`}
                  >
                    Berita Acara Penyelesaian (PDF)
                  </Text>
                  <Text
                    className={`text-[11px] ${
                      canDownloadBeritaAcara ? 'text-emerald-700/80' : 'text-slate-400'
                    }`}
                  >
                    {canDownloadBeritaAcara
                      ? 'Dokumen serah terima hasil pekerjaan'
                      : 'Tersedia setelah permintaan berstatus Selesai'}
                  </Text>
                </View>
              </View>
              {busyFileKey === 'pdf-berita-acara' ? (
                <ActivityIndicator size="small" color="#059669" />
              ) : (
                <Ionicons
                  name="download-outline"
                  size={18}
                  color={canDownloadBeritaAcara ? '#059669' : '#94a3b8'}
                />
              )}
            </Pressable>
          </View>
        </View>

        {/* Lampiran Pendukung */}
        <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-sm font-bold text-slate-900">
            Lampiran Pendukung ({detail.lampiran?.length ?? 0})
          </Text>

          {(detail.lampiran ?? []).length === 0 ? (
            <Text className="mt-2 text-xs text-slate-400">
              Tidak ada lampiran pada permintaan ini.
            </Text>
          ) : (
            <View className="mt-3 gap-2.5">
              {(detail.lampiran ?? []).map((item) => {
                const isImage = item.tipe.startsWith('image/');
                return (
                  <View
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <View className="flex-row items-center">
                      <View className="h-9 w-9 items-center justify-center rounded-lg bg-white">
                        <Ionicons
                          name={isImage ? 'image-outline' : 'document-attach-outline'}
                          size={18}
                          color="#465fff"
                        />
                      </View>
                      <View className="ml-2.5 flex-1">
                        <Text className="text-xs font-semibold text-slate-800" numberOfLines={1}>
                          {item.nama_file}
                        </Text>
                        <Text className="text-[11px] text-slate-500">
                          {formatFileSize(item.ukuran)} • {item.tipe}
                        </Text>
                      </View>
                    </View>

                    <View className="mt-2.5 flex-row gap-2">
                      <Pressable
                        onPress={() => void handlePreviewLampiran(item)}
                        disabled={busyFileKey !== null}
                        className="flex-1 flex-row items-center justify-center rounded-lg border border-brand-200 bg-white py-2 active:bg-brand-50"
                      >
                        {busyFileKey === `preview-${item.id}` ? (
                          <ActivityIndicator size="small" color="#465fff" />
                        ) : (
                          <>
                            <Ionicons name="eye-outline" size={14} color="#465fff" />
                            <Text className="ml-1.5 text-xs font-semibold text-brand-700">
                              Pratinjau
                            </Text>
                          </>
                        )}
                      </Pressable>
                      <Pressable
                        onPress={() => void handleDownloadLampiran(item)}
                        disabled={busyFileKey !== null}
                        className="flex-1 flex-row items-center justify-center rounded-lg border border-slate-200 bg-white py-2 active:bg-slate-100"
                      >
                        {busyFileKey === `download-${item.id}` ? (
                          <ActivityIndicator size="small" color="#334155" />
                        ) : (
                          <>
                            <Ionicons name="share-outline" size={14} color="#334155" />
                            <Text className="ml-1.5 text-xs font-semibold text-slate-700">
                              Unduh
                            </Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Riwayat Status (Audit Trail) */}
        <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-sm font-bold text-slate-900">Riwayat Status & Progres</Text>
          <Text className="mt-0.5 text-xs text-slate-500">
            Catatan audit trail permanen setiap perubahan status.
          </Text>

          {(detail.riwayat_status ?? []).length === 0 ? (
            <Text className="mt-3 text-xs text-slate-400">Belum ada riwayat tercatat.</Text>
          ) : (
            <View className="mt-4">
              {(detail.riwayat_status ?? []).map((item, idx, arr) => {
                const toCfg = STATUS_CONFIG[item.status_ke];
                const fromCfg = item.status_dari ? STATUS_CONFIG[item.status_dari] : null;
                const isLast = idx === arr.length - 1;

                return (
                  <View key={item.id} className="flex-row">
                    <View className="mr-3 items-center">
                      <View
                        className="mt-1 h-3 w-3 rounded-full"
                        style={{ backgroundColor: toCfg?.dotColor ?? '#465fff' }}
                      />
                      {!isLast ? <View className="my-1 w-0.5 flex-1 bg-slate-200" /> : null}
                    </View>

                    <View className={`flex-1 ${!isLast ? 'pb-4' : ''}`}>
                      <View className="flex-row flex-wrap items-center gap-1.5">
                        {fromCfg ? (
                          <>
                            <Text className="text-xs font-medium text-slate-500">
                              {fromCfg.label}
                            </Text>
                            <Ionicons name="arrow-forward" size={12} color="#94a3b8" />
                          </>
                        ) : null}
                        <Text className="text-xs font-bold text-slate-900">
                          {toCfg?.label ?? item.status_ke}
                        </Text>
                      </View>

                      <Text className="mt-0.5 text-[11px] text-slate-500">
                        {item.oleh?.name ?? 'Sistem'}
                        {item.oleh?.peran ? ` (${PERAN_LABEL[item.oleh.peran]})` : ''} •{' '}
                        {formatDateTimeWib(item.waktu)}
                      </Text>

                      {item.catatan ? (
                        <View className="mt-1.5 rounded-xl bg-slate-50 px-3 py-2">
                          <Text className="text-xs leading-5 text-slate-700">{item.catatan}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Kolom Diskusi / Komentar */}
        <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-sm font-bold text-slate-900">
            Diskusi & Komentar ({komentarList.length})
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">
            Ruang klarifikasi teknis (terpisah dari riwayat status resmi).
          </Text>

          {komentarQuery.isLoading ? (
            <View className="py-6">
              <ActivityIndicator size="small" color="#465fff" />
            </View>
          ) : komentarList.length === 0 ? (
            <Text className="mt-3 text-xs text-slate-400">
              Belum ada komentar. Mulai diskusi jika ada hal yang perlu diklarifikasi.
            </Text>
          ) : (
            <View className="mt-3 gap-2.5">
              {komentarList.map((k) => (
                <View
                  key={k.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="flex-1 text-xs font-bold text-slate-800" numberOfLines={1}>
                      {k.pengirim?.name ?? 'Pengguna'}
                    </Text>
                    {k.pengirim?.peran ? (
                      <Text className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {PERAN_LABEL[k.pengirim.peran]}
                      </Text>
                    ) : null}
                  </View>
                  <Text className="mt-1.5 text-xs leading-5 text-slate-700">{k.pesan}</Text>
                  <Text className="mt-1.5 text-[10px] text-slate-400">
                    {formatDateTimeWib(k.created_at)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Form Kirim Komentar */}
          <View className="mt-4 border-t border-slate-100 pt-3.5">
            <TextInput
              className="min-h-[84px] rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-900"
              placeholder="Tulis pesan klarifikasi atau pertanyaan..."
              placeholderTextColor="#94a3b8"
              multiline
              textAlignVertical="top"
              value={pesan}
              onChangeText={setPesan}
              editable={!createKomentar.isPending}
            />
            {komentarError ? (
              <Text className="mt-1.5 text-xs text-rose-600">{komentarError}</Text>
            ) : null}
            <Pressable
              onPress={handleSendKomentar}
              disabled={createKomentar.isPending}
              className={`mt-2.5 h-11 flex-row items-center justify-center rounded-xl ${
                createKomentar.isPending ? 'bg-brand-500/70' : 'bg-brand-500 active:bg-brand-600'
              }`}
            >
              {createKomentar.isPending ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Ionicons name="send" size={14} color="#ffffff" />
                  <Text className="ml-2 text-xs font-bold text-white">Kirim Komentar</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Modal Pratinjau Gambar */}
      <Modal
        visible={imagePreview !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setImagePreview(null)}
      >
        <View className="flex-1 bg-black/90">
          <View className="flex-row items-center justify-between px-4 pt-12 pb-3">
            <Text className="flex-1 pr-3 text-sm font-semibold text-white" numberOfLines={1}>
              {imagePreview?.title}
            </Text>
            <View className="flex-row items-center gap-2">
              {Platform.OS !== 'web' && imagePreview ? (
                <Pressable
                  onPress={async () => {
                    if (await Sharing.isAvailableAsync()) {
                      await Sharing.shareAsync(imagePreview.uri, {
                        mimeType: imagePreview.mimeType,
                        dialogTitle: imagePreview.title,
                      });
                    }
                  }}
                  className="h-9 w-9 items-center justify-center rounded-full bg-white/15"
                >
                  <Ionicons name="share-outline" size={18} color="#ffffff" />
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => setImagePreview(null)}
                className="h-9 w-9 items-center justify-center rounded-full bg-white/15"
              >
                <Ionicons name="close" size={20} color="#ffffff" />
              </Pressable>
            </View>
          </View>
          <View className="flex-1 items-center justify-center p-4">
            {imagePreview ? (
              <Image
                source={{ uri: imagePreview.uri }}
                className="h-full w-full"
                resizeMode="contain"
              />
            ) : null}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between gap-3">
      <Text className="text-xs text-slate-500">{label}</Text>
      <Text className="max-w-[65%] text-right text-xs font-semibold text-slate-800">{value}</Text>
    </View>
  );
}
