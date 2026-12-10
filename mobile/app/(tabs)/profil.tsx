import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { api } from '@/lib/api';
import { PERAN_LABEL } from '@/lib/format';
import { useAuthStore } from '@/stores/useAuthStore';

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const baseUrl = useAuthStore((s) => s.baseUrl);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [loggingOut, setLoggingOut] = useState(false);

  const performLogout = async () => {
    setLoggingOut(true);
    try {
      await api.post('/logout');
    } catch {
      // tetap bersihkan sesi lokal walaupun server tidak terjangkau
    } finally {
      await clearSession(null);
      setLoggingOut(false);
      router.replace('/login');
    }
  };

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      void performLogout();
      return;
    }

    Alert.alert('Keluar dari Aplikasi', 'Apakah Anda yakin ingin mengakhiri sesi akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Ya, Keluar',
        style: 'destructive',
        onPress: () => void performLogout(),
      },
    ]);
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <ScrollView
      className="flex-1 bg-slate-50"
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
    >
      {/* Kartu Identitas */}
      <View className="items-center rounded-2xl border border-slate-200 bg-white p-6">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-100">
          <Text className="text-2xl font-bold text-brand-700">{initial}</Text>
        </View>
        <Text className="mt-3 text-lg font-bold text-slate-900">{user?.name || '-'}</Text>
        <Text className="text-sm text-slate-500">@{user?.username || '-'}</Text>
        <View className="mt-2.5 rounded-full bg-brand-50 px-3 py-1">
          <Text className="text-xs font-semibold text-brand-700">
            {user ? PERAN_LABEL[user.peran] : '-'}
          </Text>
        </View>
      </View>

      {/* Detail Informasi Akun */}
      <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
        <Text className="mb-3 text-sm font-bold text-slate-800">Informasi Akun</Text>

        <View className="flex-row items-center justify-between border-b border-slate-100 py-2.5">
          <Text className="text-xs text-slate-500">Email</Text>
          <Text className="text-xs font-medium text-slate-800">{user?.email || '-'}</Text>
        </View>

        <View className="flex-row items-center justify-between border-b border-slate-100 py-2.5">
          <Text className="text-xs text-slate-500">Perangkat Daerah</Text>
          <Text className="max-w-[65%] text-right text-xs font-medium text-slate-800">
            {user?.perangkat_daerah
              ? `${user.perangkat_daerah.nama} (${user.perangkat_daerah.kode})`
              : 'Diskominfo'}
          </Text>
        </View>

        <View className="flex-row items-center justify-between py-2.5">
          <Text className="text-xs text-slate-500">Server Backend</Text>
          <Text className="max-w-[65%] text-right text-xs font-medium text-slate-700">
            {baseUrl}
          </Text>
        </View>
      </View>

      <Text className="mt-3 px-1 text-[11px] leading-4 text-slate-400">
        Untuk mengganti alamat server backend, silakan keluar terlebih dahulu lalu atur URL pada halaman masuk.
      </Text>

      {/* Tombol Logout */}
      <Pressable
        onPress={confirmLogout}
        disabled={loggingOut}
        className="mt-6 h-12 flex-row items-center justify-center rounded-xl border border-rose-200 bg-rose-50 active:bg-rose-100"
      >
        {loggingOut ? (
          <ActivityIndicator size="small" color="#e11d48" />
        ) : (
          <>
            <Ionicons name="log-out-outline" size={18} color="#e11d48" />
            <Text className="ml-2 text-sm font-bold text-rose-600">Keluar dari Aplikasi</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}
