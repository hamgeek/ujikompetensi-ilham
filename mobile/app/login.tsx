import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api, getApiErrorMessage } from '@/lib/api';
import { isValidHttpUrl, normalizeBaseUrl } from '@/lib/storage';
import { useAuthStore } from '@/stores/useAuthStore';
import type { ApiResponse, LoginPayload } from '@/types/api';

export default function LoginScreen() {
  const router = useRouter();
  const savedBaseUrl = useAuthStore((s) => s.baseUrl);
  const sessionNotice = useAuthStore((s) => s.sessionNotice);
  const setBaseUrl = useAuthStore((s) => s.setBaseUrl);
  const setSession = useAuthStore((s) => s.setSession);
  const clearNotice = useAuthStore((s) => s.clearNotice);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [serverInput, setServerInput] = useState(savedBaseUrl);
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [connInfo, setConnInfo] = useState<{ ok: boolean; text: string } | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setServerInput(savedBaseUrl);
  }, [savedBaseUrl]);

  const handleSaveServerUrl = async () => {
    setConnInfo(null);
    if (!serverInput.trim() || !isValidHttpUrl(serverInput)) {
      setConnInfo({
        ok: false,
        text: 'Format URL tidak valid. Contoh: http://192.168.1.10:8000',
      });
      return null;
    }

    const normalized = await setBaseUrl(serverInput);
    setServerInput(normalized);
    setConnInfo({ ok: true, text: `Alamat server disimpan: ${normalized}` });
    return normalized;
  };

  const handleTestConnection = async () => {
    const normalized = await handleSaveServerUrl();
    if (!normalized) return;

    setTestingConn(true);
    setConnInfo(null);
    try {
      const res = await axios.get(`${normalized}/api/me`, {
        timeout: 6000,
        headers: { Accept: 'application/json' },
        validateStatus: () => true,
      });

      if (res.status === 401 || res.status === 200) {
        setConnInfo({
          ok: true,
          text: `Server backend terhubung (${normalized}).`,
        });
      } else {
        setConnInfo({
          ok: false,
          text: `Server merespons status ${res.status}. Pastikan alamat backend Laravel benar.`,
        });
      }
    } catch {
      setConnInfo({
        ok: false,
        text: 'Gagal terhubung ke server. Pastikan Laravel jalan dan IP/port bisa diakses dari perangkat ini.',
      });
    } finally {
      setTestingConn(false);
    }
  };

  const handleLogin = async () => {
    setErrorMsg(null);
    clearNotice();

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setErrorMsg('Username dan kata sandi wajib diisi.');
      return;
    }

    if (!serverInput.trim() || !isValidHttpUrl(serverInput)) {
      setShowServerConfig(true);
      setErrorMsg('Alamat server backend tidak valid. Periksa pengaturan server di bawah.');
      return;
    }

    const normalized = normalizeBaseUrl(serverInput);
    if (normalized !== savedBaseUrl) {
      await setBaseUrl(normalized);
      setServerInput(normalized);
    }

    setLoading(true);
    try {
      const { data } = await api.post<ApiResponse<LoginPayload>>('/login', {
        username: trimmedUser,
        password,
        device_name: `mobile-${Platform.OS}`,
      });

      await setSession(data.data.token, data.data.user);
      router.replace('/(tabs)');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Login gagal. Periksa username dan kata sandi Anda.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Branding */}
          <View className="mb-7 items-center">
            <View className="mb-3 h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 shadow-sm">
              <Text className="text-2xl font-bold text-white">SI</Text>
            </View>
            <Text className="text-2xl font-bold text-slate-900">SI-Permintaan</Text>
            <Text className="mt-1 text-center text-sm text-slate-500">
              Pemantauan Permintaan Aplikasi Perangkat Daerah{'\n'}Diskominfo
            </Text>
          </View>

          {/* Card Form Login */}
          <View className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Text className="text-lg font-bold text-slate-900">Masuk ke Akun</Text>
            <Text className="mt-1 text-xs text-slate-500">
              Gunakan username dan kata sandi yang sama dengan aplikasi web.
            </Text>

            {sessionNotice ? (
              <View className="mt-4 flex-row items-start rounded-xl border border-amber-200 bg-amber-50 p-3">
                <Ionicons name="information-circle" size={18} color="#b45309" />
                <Text className="ml-2 flex-1 text-xs leading-5 text-amber-800">
                  {sessionNotice}
                </Text>
              </View>
            ) : null}

            {errorMsg ? (
              <View className="mt-4 flex-row items-start rounded-xl border border-rose-200 bg-rose-50 p-3">
                <Ionicons name="alert-circle" size={18} color="#e11d48" />
                <Text className="ml-2 flex-1 text-xs leading-5 text-rose-700">{errorMsg}</Text>
              </View>
            ) : null}

            <View className="mt-5">
              <Text className="mb-1.5 text-xs font-semibold text-slate-700">Username</Text>
              <View className="flex-row items-center rounded-xl border border-slate-300 bg-slate-50 px-3.5">
                <Ionicons name="person-outline" size={18} color="#64748b" />
                <TextInput
                  className="ml-2.5 h-12 flex-1 text-sm text-slate-900"
                  placeholder="contoh: admin atau operator.dinas"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={username}
                  onChangeText={setUsername}
                  editable={!loading}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View className="mt-4">
              <Text className="mb-1.5 text-xs font-semibold text-slate-700">Kata Sandi</Text>
              <View className="flex-row items-center rounded-xl border border-slate-300 bg-slate-50 px-3.5">
                <Ionicons name="lock-closed-outline" size={18} color="#64748b" />
                <TextInput
                  className="ml-2.5 h-12 flex-1 text-sm text-slate-900"
                  placeholder="Masukkan kata sandi"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#64748b"
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleLogin}
              disabled={loading}
              className={`mt-6 h-12 flex-row items-center justify-center rounded-xl ${
                loading ? 'bg-brand-500/70' : 'bg-brand-500 active:bg-brand-600'
              }`}
            >
              {loading ? (
                <>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text className="ml-2 text-sm font-semibold text-white">Memproses...</Text>
                </>
              ) : (
                <Text className="text-sm font-semibold text-white">Masuk</Text>
              )}
            </Pressable>
          </View>

          {/* Pengaturan URL Server Backend */}
          <View className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <Pressable
              onPress={() => setShowServerConfig((v) => !v)}
              className="flex-row items-center justify-between"
            >
              <View className="flex-1 flex-row items-center pr-2">
                <View className="h-8 w-8 items-center justify-center rounded-lg bg-brand-50">
                  <Ionicons name="server-outline" size={16} color="#465fff" />
                </View>
                <View className="ml-2.5 flex-1">
                  <Text className="text-xs font-semibold text-slate-800">
                    Alamat Server Backend
                  </Text>
                  <Text className="text-xs text-slate-500" numberOfLines={1}>
                    {savedBaseUrl}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center">
                <Text className="mr-1 text-xs font-semibold text-brand-600">
                  {showServerConfig ? 'Tutup' : 'Atur'}
                </Text>
                <Ionicons
                  name={showServerConfig ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color="#3641f5"
                />
              </View>
            </Pressable>

            {showServerConfig ? (
              <View className="mt-4 border-t border-slate-100 pt-3.5">
                <Text className="mb-1.5 text-xs font-medium text-slate-600">
                  URL Backend Laravel (tanpa akhiran /api)
                </Text>
                <TextInput
                  className="h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs text-slate-900"
                  placeholder="http://192.168.1.10:8000"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  value={serverInput}
                  onChangeText={setServerInput}
                />

                {/* Preset Cepat */}
                <View className="mt-2.5 flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={() => setServerInput('http://10.0.2.2:8000')}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 active:bg-slate-100"
                  >
                    <Text className="text-[11px] font-medium text-slate-700">
                      Emulator (10.0.2.2:8000)
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setServerInput('http://127.0.0.1:8000')}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 active:bg-slate-100"
                  >
                    <Text className="text-[11px] font-medium text-slate-700">
                      Localhost (127.0.0.1:8000)
                    </Text>
                  </Pressable>
                </View>

                <View className="mt-3 flex-row gap-2">
                  <Pressable
                    onPress={handleSaveServerUrl}
                    className="flex-1 items-center justify-center rounded-xl bg-slate-800 py-2.5 active:bg-slate-900"
                  >
                    <Text className="text-xs font-semibold text-white">Simpan URL</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleTestConnection}
                    disabled={testingConn}
                    className="flex-1 flex-row items-center justify-center rounded-xl border border-brand-200 bg-brand-50 py-2.5 active:bg-brand-100"
                  >
                    {testingConn ? (
                      <ActivityIndicator size="small" color="#465fff" />
                    ) : (
                      <Text className="text-xs font-semibold text-brand-700">Tes Koneksi</Text>
                    )}
                  </Pressable>
                </View>

                {connInfo ? (
                  <View
                    className={`mt-3 rounded-xl px-3 py-2 ${
                      connInfo.ok ? 'bg-emerald-50' : 'bg-rose-50'
                    }`}
                  >
                    <Text
                      className={`text-xs leading-4 ${
                        connInfo.ok ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {connInfo.text}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
