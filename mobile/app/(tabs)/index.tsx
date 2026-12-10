import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { PrioritasBadge, StatusBadge } from '@/components/Badges';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateView';
import { getApiErrorMessage } from '@/lib/api';
import { formatDate, PERAN_LABEL, STATUS_CONFIG } from '@/lib/format';
import { useDashboardSummary, usePermintaanList, useUnreadCount } from '@/queries/hooks';
import { useAuthStore } from '@/stores/useAuthStore';
import type { StatusPermintaan } from '@/types/api';

const STATUS_ORDER: StatusPermintaan[] = [
  'diajukan',
  'diverifikasi',
  'disetujui',
  'dikerjakan',
  'selesai',
  'ditolak',
];

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const summaryQuery = useDashboardSummary();
  const recentQuery = usePermintaanList({ page: 1, per_page: 5, sort: '-updated_at' });
  const unreadQuery = useUnreadCount(Boolean(user));

  const isRefreshing = summaryQuery.isRefetching || recentQuery.isRefetching;

  const handleRefresh = () => {
    void summaryQuery.refetch();
    void recentQuery.refetch();
    void unreadQuery.refetch();
  };

  if (summaryQuery.isLoading && !summaryQuery.data) {
    return <LoadingState message="Memuat ringkasan dashboard..." />;
  }

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#465fff" />
      }
    >
      <View className="rounded-2xl bg-brand-500 p-5 shadow-sm">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-xs font-medium text-brand-100">
              {user ? PERAN_LABEL[user.peran] : 'Pengguna'}
            </Text>
            <Text className="mt-0.5 text-xl font-bold text-white" numberOfLines={1}>
              {user?.name ?? 'Pengguna'}
            </Text>
            <Text className="mt-1 text-xs text-brand-100" numberOfLines={1}>
              {user?.perangkat_daerah?.nama || 'Diskominfo Kabupaten Nusantara Jaya'}
            </Text>
          </View>
          <View className="items-end rounded-xl bg-white/15 px-3.5 py-2.5">
            <Text className="text-[11px] font-medium text-brand-100">Total</Text>
            <Text className="text-2xl font-bold text-white">
              {summaryQuery.data?.total_permintaan ?? 0}
            </Text>
          </View>
        </View>
      </View>

      {summaryQuery.isError ? (
        <View className="mt-4">
          <ErrorState message={getApiErrorMessage(summaryQuery.error)} onRetry={handleRefresh} />
        </View>
      ) : summaryQuery.data ? (
        <>
          <Text className="mt-6 mb-3 text-sm font-bold text-slate-800">
            Ringkasan Berdasarkan Status
          </Text>
          <View className="flex-row flex-wrap justify-between gap-y-2.5">
            {STATUS_ORDER.map((st) => {
              const cfg = STATUS_CONFIG[st];
              const count = summaryQuery.data?.per_status?.[st] ?? 0;
              return (
                <Pressable
                  key={st}
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/permintaan', params: { status: st } })
                  }
                  className="w-[48.5%] rounded-2xl border border-slate-200 bg-white p-3.5 active:bg-slate-50"
                >
                  <View className="flex-row items-center justify-between">
                    <View
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: cfg.dotColor }}
                    />
                    <Ionicons name="chevron-forward" size={14} color="#94a3b8" />
                  </View>
                  <Text className="mt-2.5 text-2xl font-bold text-slate-900">{count}</Text>
                  <Text className="mt-0.5 text-xs font-medium text-slate-500">{cfg.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {summaryQuery.data.per_prioritas ? (
            <View className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
              <Text className="text-sm font-bold text-slate-800">Rekap Tingkat Prioritas</Text>
              <View className="mt-3 flex-row justify-between gap-2">
                {[
                  { key: 'tinggi', label: 'Tinggi', cls: 'bg-rose-50 text-rose-700' },
                  { key: 'sedang', label: 'Sedang', cls: 'bg-amber-50 text-amber-700' },
                  { key: 'rendah', label: 'Rendah', cls: 'bg-slate-100 text-slate-700' },
                  { key: 'belum_ditetapkan', label: 'Belum', cls: 'bg-slate-50 text-slate-500' },
                ].map((item) => (
                  <View
                    key={item.key}
                    className={`flex-1 items-center rounded-xl py-2.5 ${item.cls.split(' ')[0]}`}
                  >
                    <Text className={`text-lg font-bold ${item.cls.split(' ')[1]}`}>
                      {summaryQuery.data?.per_prioritas?.[
                        item.key as keyof typeof summaryQuery.data.per_prioritas
                      ] ?? 0}
                    </Text>
                    <Text className="mt-0.5 text-[11px] font-medium text-slate-600">
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {summaryQuery.data.per_perangkat_daerah &&
          summaryQuery.data.per_perangkat_daerah.length > 0 ? (
            <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
              <Text className="mb-3 text-sm font-bold text-slate-800">
                Rekap per Perangkat Daerah
              </Text>
              {summaryQuery.data.per_perangkat_daerah.slice(0, 6).map((opd, idx) => (
                <View
                  key={opd.perangkat_daerah_id}
                  className={`flex-row items-center justify-between py-2.5 ${
                    idx > 0 ? 'border-t border-slate-100' : ''
                  }`}
                >
                  <View className="flex-1 pr-3">
                    <Text className="text-xs font-semibold text-slate-800" numberOfLines={1}>
                      {opd.nama}
                    </Text>
                    <Text className="text-[11px] text-slate-400">{opd.kode}</Text>
                  </View>
                  <View className="rounded-lg bg-brand-50 px-2.5 py-1">
                    <Text className="text-xs font-bold text-brand-700">{opd.total}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </>
      ) : null}

      <View className="mt-6 mb-3 flex-row items-center justify-between">
        <Text className="text-sm font-bold text-slate-800">Permintaan Terbaru</Text>
        <Pressable onPress={() => router.push('/(tabs)/permintaan')}>
          <Text className="text-xs font-semibold text-brand-600">Lihat Semua</Text>
        </Pressable>
      </View>

      {recentQuery.isLoading ? (
        <LoadingState message="Memuat daftar terbaru..." />
      ) : recentQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(recentQuery.error)}
          onRetry={() => void recentQuery.refetch()}
        />
      ) : (recentQuery.data?.data ?? []).length === 0 ? (
        <EmptyState
          title="Belum Ada Permintaan"
          description="Permintaan yang masuk atau ditugaskan kepada Anda akan tampil di sini."
        />
      ) : (
        <View className="gap-2.5">
          {(recentQuery.data?.data ?? []).map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push(`/permintaan/${item.id}`)}
              className="rounded-2xl border border-slate-200 bg-white p-4 active:bg-slate-50"
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold text-brand-600">{item.nomor}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text className="mt-1.5 text-sm font-bold text-slate-900" numberOfLines={2}>
                {item.judul}
              </Text>
              <View className="mt-2.5 flex-row flex-wrap items-center justify-between gap-2">
                <Text className="text-xs text-slate-500" numberOfLines={1}>
                  {item.perangkat_daerah || 'Perangkat Daerah'} • Target {formatDate(item.target_tanggal)}
                </Text>
                <PrioritasBadge prioritas={item.prioritas} />
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
