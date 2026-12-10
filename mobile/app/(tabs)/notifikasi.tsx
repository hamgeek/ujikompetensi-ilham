import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '@/components/StateView';
import { getApiErrorMessage } from '@/lib/api';
import { formatDateTimeWib } from '@/lib/format';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/queries/hooks';
import type { NotificationItem } from '@/types/api';

export default function NotificationsScreen() {
  const router = useRouter();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);

  const notifQuery = useNotifications({ page, unreadOnly });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const items = notifQuery.data?.data ?? [];
  const meta = notifQuery.data?.meta;

  const handleTapItem = (item: NotificationItem) => {
    if (item.read_at === null) {
      const shouldStepBack = unreadOnly && items.length === 1 && page > 1;
      markRead.mutate(item.id, {
        onSuccess: () => {
          if (shouldStepBack) setPage((p) => Math.max(1, p - 1));
        },
      });
    }

    if (item.permintaan_id) {
      router.push(`/permintaan/${item.permintaan_id}`);
    }
  };

  const renderItem = ({ item }: { item: NotificationItem }) => {
    const isUnread = item.read_at === null;

    return (
      <Pressable
        onPress={() => handleTapItem(item)}
        className={`mb-2.5 rounded-2xl border p-4 active:opacity-90 ${
          isUnread ? 'border-brand-200 bg-brand-50/60' : 'border-slate-200 bg-white'
        }`}
      >
        <View className="flex-row items-start justify-between gap-2">
          <View className="flex-1 flex-row items-center">
            {isUnread ? (
              <View className="mr-2 h-2 w-2 rounded-full bg-brand-500" />
            ) : null}
            <Text className="flex-1 text-sm font-bold text-slate-900" numberOfLines={1}>
              {item.judul || 'Notifikasi Sistem'}
            </Text>
          </View>
          {item.permintaan_id ? (
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
          ) : null}
        </View>

        <Text className="mt-1.5 text-xs leading-5 text-slate-600">{item.pesan}</Text>

        <View className="mt-2.5 flex-row items-center justify-between">
          <Text className="text-[11px] font-medium text-brand-600">
            {item.nomor_permintaan || ''}
          </Text>
          <Text className="text-[11px] text-slate-400">
            {formatDateTimeWib(item.created_at)}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-slate-50">
      {/* Toolbar Filter */}
      <View className="flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => {
              setUnreadOnly(false);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 ${
              !unreadOnly ? 'bg-brand-500' : 'border border-slate-200 bg-slate-50'
            }`}
          >
            <Text className={`text-xs font-semibold ${!unreadOnly ? 'text-white' : 'text-slate-600'}`}>
              Semua
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setUnreadOnly(true);
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 ${
              unreadOnly ? 'bg-brand-500' : 'border border-slate-200 bg-slate-50'
            }`}
          >
            <Text className={`text-xs font-semibold ${unreadOnly ? 'text-white' : 'text-slate-600'}`}>
              Belum Dibaca
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => markAll.mutate()}
          disabled={markAll.isPending}
          className="flex-row items-center rounded-lg px-2 py-1 active:bg-slate-100"
        >
          <Ionicons name="checkmark-done-outline" size={16} color="#465fff" />
          <Text className="ml-1 text-xs font-semibold text-brand-600">
            {markAll.isPending ? 'Memproses...' : 'Baca Semua'}
          </Text>
        </Pressable>
      </View>

      {notifQuery.isLoading && !notifQuery.data ? (
        <LoadingState message="Memuat notifikasi..." />
      ) : notifQuery.isError ? (
        <View className="p-4">
          <ErrorState
            message={getApiErrorMessage(notifQuery.error)}
            onRetry={() => void notifQuery.refetch()}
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
              refreshing={notifQuery.isRefetching}
              onRefresh={() => void notifQuery.refetch()}
              tintColor="#465fff"
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="notifications-off-outline"
              title={unreadOnly ? 'Semua Notifikasi Sudah Dibaca' : 'Belum Ada Notifikasi'}
              description="Pemberitahuan perubahan status, penugasan, progres, dan komentar baru akan muncul di sini."
            />
          }
          ListFooterComponent={
            meta && meta.last_page > 1 ? (
              <View className="mt-2 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <Pressable
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                  className={`rounded-lg px-3 py-1.5 ${
                    page <= 1 ? 'bg-slate-100' : 'bg-brand-50'
                  }`}
                >
                  <Text className={`text-xs font-semibold ${page <= 1 ? 'text-slate-400' : 'text-brand-700'}`}>
                    Sebelumnya
                  </Text>
                </Pressable>
                <Text className="text-xs text-slate-600">
                  Hal {meta.page} / {meta.last_page}
                </Text>
                <Pressable
                  disabled={page >= meta.last_page}
                  onPress={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  className={`rounded-lg px-3 py-1.5 ${
                    page >= meta.last_page ? 'bg-slate-100' : 'bg-brand-50'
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
