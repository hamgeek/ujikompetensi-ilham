import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { JenisBadge, PrioritasBadge, StatusBadge } from '@/components/Badges';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateView';
import { getApiErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { usePermintaanList } from '@/queries/hooks';
import type { PermintaanListItem } from '@/types/api';

const STATUS_FILTERS = [
  { value: '', label: 'Semua' },
  { value: 'diajukan', label: 'Diajukan' },
  { value: 'diverifikasi', label: 'Diverifikasi' },
  { value: 'disetujui', label: 'Disetujui' },
  { value: 'dikerjakan', label: 'Dikerjakan' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'ditolak', label: 'Ditolak' },
];

export default function PermintaanListScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ status?: string }>();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState(params.status ?? '');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (typeof params.status === 'string') {
      setStatus(params.status);
      setPage(1);
    }
  }, [params.status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const listQuery = usePermintaanList({
    page,
    per_page: 10,
    search: debouncedSearch,
    status,
    sort: '-updated_at',
  });

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;

  const renderItem = ({ item }: { item: PermintaanListItem }) => (
    <Pressable
      onPress={() => router.push(`/permintaan/${item.id}`)}
      className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 active:bg-slate-50"
    >
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-xs font-bold text-brand-600">{item.nomor}</Text>
        <StatusBadge status={item.status} />
      </View>

      <Text className="mt-2 text-sm font-bold leading-5 text-slate-900" numberOfLines={2}>
        {item.judul}
      </Text>

      {item.perangkat_daerah ? (
        <View className="mt-1.5 flex-row items-center">
          <Ionicons name="business-outline" size={13} color="#64748b" />
          <Text className="ml-1.5 flex-1 text-xs text-slate-500" numberOfLines={1}>
            {item.perangkat_daerah}
          </Text>
        </View>
      ) : null}

      <View className="mt-3 flex-row flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <View className="flex-row items-center gap-1.5">
          <JenisBadge jenis={item.jenis} />
          <PrioritasBadge prioritas={item.prioritas} />
        </View>
        <Text className="text-[11px] font-medium text-slate-400">
          Target: {formatDate(item.target_tanggal)}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <View className="flex-1 bg-slate-50">
      {/* Search & Filter Bar */}
      <View className="border-b border-slate-200 bg-white px-4 pt-3 pb-3">
        <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
          <Ionicons name="search-outline" size={18} color="#64748b" />
          <TextInput
            className="ml-2 h-10 flex-1 text-sm text-slate-900"
            placeholder="Cari nomor atau judul permintaan..."
            placeholderTextColor="#94a3b8"
            value={searchInput}
            onChangeText={setSearchInput}
            returnKeyType="search"
          />
          {searchInput ? (
            <Pressable onPress={() => setSearchInput('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3"
          contentContainerStyle={{ gap: 8 }}
        >
          {STATUS_FILTERS.map((f) => {
            const active = status === f.value;
            return (
              <Pressable
                key={f.value || 'all'}
                onPress={() => {
                  setStatus(f.value);
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 ${
                  active ? 'bg-brand-500' : 'border border-slate-200 bg-slate-50'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active ? 'text-white' : 'text-slate-600'
                  }`}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {listQuery.isLoading && !listQuery.data ? (
        <LoadingState message="Memuat daftar permintaan..." />
      ) : listQuery.isError ? (
        <View className="p-4">
          <ErrorState
            message={getApiErrorMessage(listQuery.error)}
            onRetry={() => void listQuery.refetch()}
          />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 28, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={listQuery.isRefetching}
              onRefresh={() => void listQuery.refetch()}
              tintColor="#465fff"
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="file-tray-outline"
              title="Belum Ada Data Permintaan"
              description={
                debouncedSearch || status
                  ? 'Tidak ditemukan permintaan yang sesuai filter atau kata kunci pencarian.'
                  : 'Daftar permintaan sesuai hak akses Anda akan muncul di sini.'
              }
            />
          }
          ListFooterComponent={
            meta && meta.last_page > 1 ? (
              <View className="mt-2 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <Pressable
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                  className={`rounded-lg px-3 py-1.5 ${
                    page <= 1 ? 'bg-slate-100' : 'bg-brand-50 active:bg-brand-100'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      page <= 1 ? 'text-slate-400' : 'text-brand-700'
                    }`}
                  >
                    Sebelumnya
                  </Text>
                </Pressable>
                <Text className="text-xs font-medium text-slate-600">
                  Hal {meta.page} / {meta.last_page} ({meta.total} data)
                </Text>
                <Pressable
                  disabled={page >= meta.last_page}
                  onPress={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  className={`rounded-lg px-3 py-1.5 ${
                    page >= meta.last_page ? 'bg-slate-100' : 'bg-brand-50 active:bg-brand-100'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      page >= meta.last_page ? 'text-slate-400' : 'text-brand-700'
                    }`}
                  >
                    Berikutnya
                  </Text>
                </Pressable>
              </View>
            ) : undefined
          }
        />
      )}
    </View>
  );
}
