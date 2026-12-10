import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { StatusBadge } from '@/components/Badges';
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
  const [opdExpanded, setOpdExpanded] = useState(false);

  const summaryQuery = useDashboardSummary();
  const recentQuery = usePermintaanList({ page: 1, per_page: 4, sort: '-updated_at' });
  const unreadQuery = useUnreadCount(Boolean(user));

  const isRefreshing = summaryQuery.isRefetching || recentQuery.isRefetching;

  const handleRefresh = () => {
    void summaryQuery.refetch();
    void recentQuery.refetch();
    void unreadQuery.refetch();
  };

  if (summaryQuery.isLoading && !summaryQuery.data) {
    return <LoadingState message="Memuat ringkasan beranda..." />;
  }

  const summary = summaryQuery.data;
  const perStatus = summary?.per_status;
  const antreanCount = (perStatus?.diajukan ?? 0) + (perStatus?.diverifikasi ?? 0);
  const prosesCount = (perStatus?.disetujui ?? 0) + (perStatus?.dikerjakan ?? 0);
  const selesaiCount = perStatus?.selesai ?? 0;

  const firstName = user?.name?.split(' ')[0] || 'Pengguna';
  const unreadCount = unreadQuery.data ?? 0;
  const opdList = summary?.per_perangkat_daerah ?? [];
  const recentItems = recentQuery.data?.data ?? [];

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 32 }}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#465fff" />
      }
    >
      {/* Top Greeting Bar */}
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-xl font-bold text-slate-900" numberOfLines={1}>
            Halo, {firstName}
          </Text>
          <Text className="mt-0.5 text-sm text-slate-500" numberOfLines={1}>
            {user ? PERAN_LABEL[user.peran] : 'Pengguna'} ·{' '}
            {user?.perangkat_daerah?.nama || 'Diskominfo'}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/notifikasi')}
          className="relative h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white active:bg-slate-100"
        >
          <Ionicons name="notifications-outline" size={21} color="#1e293b" />
          {unreadCount > 0 ? (
            <View className="absolute -top-0.5 -right-0.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 py-0.5">
              <Text className="text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {summaryQuery.isError ? (
        <View className="mt-5">
          <ErrorState
            message={getApiErrorMessage(summaryQuery.error)}
            onRetry={handleRefresh}
          />
        </View>
      ) : summary ? (
        <>
          {/* Hero Spotlight Card */}
          <View className="mt-5 rounded-3xl bg-brand-500 p-5 shadow-sm">
            <View className="flex-row items-start justify-between">
              <View>
                <Text className="text-sm font-medium text-brand-100">Total Permintaan</Text>
                <Text className="mt-1 text-4xl font-bold tracking-tight text-white">
                  {summary.total_permintaan}
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/(tabs)/permintaan')}
                className="flex-row items-center rounded-full bg-white/20 px-3.5 py-2 active:bg-white/30"
              >
                <Text className="text-xs font-semibold text-white">Lihat Semua</Text>
                <Ionicons name="arrow-forward" size={14} color="#ffffff" style={{ marginLeft: 4 }} />
              </Pressable>
            </View>

            {/* 3 Ringkasan Utama */}
            <View className="mt-5 flex-row rounded-2xl bg-white/15 p-3">
              <View className="flex-1 items-center">
                <Text className="text-lg font-bold text-white">{antreanCount}</Text>
                <Text className="mt-0.5 text-xs text-brand-100">Antrean</Text>
              </View>
              <View className="w-px bg-white/20" />
              <View className="flex-1 items-center">
                <Text className="text-lg font-bold text-white">{prosesCount}</Text>
                <Text className="mt-0.5 text-xs text-brand-100">Diproses</Text>
              </View>
              <View className="w-px bg-white/20" />
              <View className="flex-1 items-center">
                <Text className="text-lg font-bold text-white">{selesaiCount}</Text>
                <Text className="mt-0.5 text-xs text-brand-100">Selesai</Text>
              </View>
            </View>
          </View>

          {/* Filter Cepat per Status (Horizontal Swipe) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-4 -mx-[18px]"
            contentContainerStyle={{ paddingHorizontal: 18, gap: 10 }}
          >
            {STATUS_ORDER.map((st) => {
              const cfg = STATUS_CONFIG[st];
              const count = perStatus?.[st] ?? 0;
              return (
                <Pressable
                  key={st}
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/permintaan', params: { status: st } })
                  }
                  className="flex-row items-center rounded-full border border-slate-200 bg-white px-3.5 py-2.5 active:bg-slate-50"
                >
                  <View
                    className="mr-2 h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cfg.dotColor }}
                  />
                  <Text className="text-sm font-medium text-slate-700">{cfg.label}</Text>
                  <View className="ml-2 rounded-full bg-slate-100 px-2 py-0.5">
                    <Text className="text-xs font-bold text-slate-800">{count}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Khusus Admin: Ringkasan Prioritas & OPD (Expandable) */}
          {summary.per_prioritas ? (
            <View className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-bold text-slate-900">Prioritas & Instansi</Text>
                {opdList.length > 0 ? (
                  <Pressable
                    onPress={() => setOpdExpanded((v) => !v)}
                    className="flex-row items-center"
                  >
                    <Text className="mr-1 text-xs font-semibold text-brand-600">
                      {opdExpanded ? 'Tutup OPD' : `${opdList.length} OPD`}
                    </Text>
                    <Ionicons
                      name={opdExpanded ? 'chevron-up' : 'chevron-down'}
                      size={15}
                      color="#3641f5"
                    />
                  </Pressable>
                ) : null}
              </View>

              <View className="mt-3 flex-row gap-2.5">
                {[
                  { key: 'tinggi', label: 'Tinggi', bg: 'bg-rose-50', txt: 'text-rose-700' },
                  { key: 'sedang', label: 'Sedang', bg: 'bg-amber-50', txt: 'text-amber-700' },
                  { key: 'rendah', label: 'Rendah', bg: 'bg-slate-100', txt: 'text-slate-700' },
                ].map((item) => {
                  const val =
                    summary.per_prioritas?.[
                      item.key as keyof typeof summary.per_prioritas
                    ] ?? 0;
                  return (
                    <View
                      key={item.key}
                      className={`flex-1 flex-row items-center justify-between rounded-xl px-3 py-2.5 ${item.bg}`}
                    >
                      <Text className="text-xs font-medium text-slate-600">{item.label}</Text>
                      <Text className={`text-sm font-bold ${item.txt}`}>{val}</Text>
                    </View>
                  );
                })}
              </View>

              {opdExpanded && opdList.length > 0 ? (
                <View className="mt-3.5 border-t border-slate-100 pt-2">
                  {opdList.map((opd, idx) => (
                    <View
                      key={opd.perangkat_daerah_id}
                      className={`flex-row items-center justify-between py-2.5 ${
                        idx > 0 ? 'border-t border-slate-100' : ''
                      }`}
                    >
                      <Text className="flex-1 pr-3 text-sm text-slate-700" numberOfLines={1}>
                        {opd.nama}
                      </Text>
                      <View className="rounded-lg bg-brand-50 px-2.5 py-1">
                        <Text className="text-xs font-bold text-brand-700">{opd.total}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      {/* Permintaan Terbaru */}
      <View className="mt-6 mb-3 flex-row items-center justify-between">
        <Text className="text-base font-bold text-slate-900">Permintaan Terbaru</Text>
        <Pressable
          onPress={() => router.push('/(tabs)/permintaan')}
          className="flex-row items-center"
        >
          <Text className="text-sm font-semibold text-brand-600">Semua</Text>
          <Ionicons name="chevron-forward" size={16} color="#3641f5" />
        </Pressable>
      </View>

      {recentQuery.isLoading ? (
        <LoadingState message="Memuat daftar terbaru..." />
      ) : recentQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(recentQuery.error)}
          onRetry={() => void recentQuery.refetch()}
        />
      ) : recentItems.length === 0 ? (
        <EmptyState
          title="Belum Ada Permintaan"
          description="Permintaan terbaru sesuai peran Anda akan tampil di sini."
        />
      ) : (
        <View className="gap-3">
          {recentItems.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push(`/permintaan/${item.id}`)}
              className="rounded-2xl border border-slate-200 bg-white p-4 active:bg-slate-50"
            >
              <View className="flex-row items-center justify-between gap-2">
                <Text className="text-xs font-semibold text-brand-600">{item.nomor}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text className="mt-2 text-base font-semibold leading-5 text-slate-900" numberOfLines={2}>
                {item.judul}
              </Text>
              <View className="mt-2.5 flex-row items-center justify-between">
                <Text className="flex-1 pr-2 text-xs text-slate-500" numberOfLines={1}>
                  {item.perangkat_daerah || 'Perangkat Daerah'} · Target {formatDate(item.target_tanggal)}
                </Text>
                <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
