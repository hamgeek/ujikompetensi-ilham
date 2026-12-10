import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

export function LoadingState({ message = 'Memuat data...' }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center px-6 py-16">
      <ActivityIndicator size="large" color="#465fff" />
      <Text className="mt-3 text-sm text-slate-500">{message}</Text>
    </View>
  );
}

export function EmptyState({
  icon = 'document-text-outline',
  title,
  description,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}) {
  return (
    <View className="items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12">
      <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-slate-100">
        <Ionicons name={icon} size={26} color="#64748b" />
      </View>
      <Text className="text-center text-base font-semibold text-slate-800">{title}</Text>
      {description ? (
        <Text className="mt-1.5 text-center text-sm leading-5 text-slate-500">{description}</Text>
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View className="items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10">
      <View className="mb-3 h-12 w-12 items-center justify-center rounded-full bg-rose-100">
        <Ionicons name="cloud-offline-outline" size={24} color="#e11d48" />
      </View>
      <Text className="text-center text-base font-semibold text-rose-800">
        Gagal Memuat Data
      </Text>
      <Text className="mt-1.5 text-center text-sm leading-5 text-rose-700">{message}</Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          className="mt-4 rounded-xl bg-rose-600 px-5 py-2.5 active:bg-rose-700"
        >
          <Text className="text-sm font-semibold text-white">Coba Lagi</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
