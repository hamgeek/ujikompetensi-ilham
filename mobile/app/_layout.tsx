import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import { useAuthStore } from '@/stores/useAuthStore';
import type { ApiResponse, UserItem } from '@/types/api';

function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();

  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const initFromStorage = useAuthStore((s) => s.initFromStorage);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const markHydrated = useAuthStore((s) => s.markHydrated);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const { token: savedToken } = await initFromStorage();
      if (savedToken) {
        try {
          const { data } = await api.get<ApiResponse<UserItem>>('/me');
          if (active) {
            setUser(data.data);
          }
        } catch {
          if (active) {
            await clearSession(null);
          }
        }
      }
      if (active) {
        markHydrated();
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [initFromStorage, setUser, clearSession, markHydrated]);

  useEffect(() => {
    if (!hydrated) return;

    const inLogin = segments[0] === 'login';
    const isAuthed = Boolean(token && user);

    if (!isAuthed && !inLogin) {
      router.replace('/login');
    } else if (isAuthed && inLogin) {
      router.replace('/(tabs)');
    }
  }, [hydrated, token, user, segments, router]);

  if (!hydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl bg-brand-500">
          <Text className="text-xl font-bold text-white">SI</Text>
        </View>
        <ActivityIndicator size="small" color="#465fff" />
        <Text className="mt-3 text-sm text-slate-500">Memuat aplikasi...</Text>
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <AuthGate>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#f8fafc' },
            }}
          >
            <Stack.Screen name="login" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="permintaan/[id]"
              options={{
                headerShown: true,
                title: 'Detail Permintaan',
                headerStyle: { backgroundColor: '#ffffff' },
                headerTintColor: '#0f172a',
                headerShadowVisible: false,
              }}
            />
          </Stack>
        </AuthGate>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
