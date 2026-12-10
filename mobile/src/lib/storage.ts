import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'si_permintaan_token';
const BASE_URL_KEY = 'si_permintaan_base_url';

export const DEFAULT_BASE_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000';

export function normalizeBaseUrl(raw: string): string {
  let cleaned = raw.trim();
  if (!cleaned) {
    return DEFAULT_BASE_URL;
  }

  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `http://${cleaned}`;
  }

  cleaned = cleaned.replace(/\/+$/, '');
  cleaned = cleaned.replace(/\/api$/i, '');

  return cleaned;
}

export function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(normalizeBaseUrl(raw));
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function getSavedBaseUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(BASE_URL_KEY);
    return saved ? normalizeBaseUrl(saved) : DEFAULT_BASE_URL;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

export async function saveBaseUrl(url: string): Promise<string> {
  const normalized = normalizeBaseUrl(url);
  await AsyncStorage.setItem(BASE_URL_KEY, normalized);
  return normalized;
}

export async function getSavedToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(TOKEN_KEY);
    }
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function removeToken(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(TOKEN_KEY);
      return;
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch {
    // abaikan jika kunci sudah tidak ada
  }
}
