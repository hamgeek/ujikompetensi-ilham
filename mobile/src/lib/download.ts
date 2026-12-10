import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { useAuthStore } from '@/stores/useAuthStore';

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function downloadAuthFile(
  apiPath: string,
  fileName: string
): Promise<{ uri: string; file?: File }> {
  const { baseUrl, token } = useAuthStore.getState();
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const fullUrl = `${baseUrl}${normalizedPath}`;
  const headers: Record<string, string> = token
    ? { Authorization: `Bearer ${token}`, Accept: '*/*' }
    : { Accept: '*/*' };

  if (Platform.OS === 'web') {
    const res = await fetch(fullUrl, { headers });
    if (!res.ok) {
      throw new Error(`Gagal mengunduh berkas (HTTP ${res.status}).`);
    }
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    return { uri: blobUrl };
  }

  const target = new File(Paths.cache, sanitizeFileName(fileName));
  const downloaded = await File.downloadFileAsync(fullUrl, target, {
    headers,
    idempotent: true,
  });

  return { uri: downloaded.uri, file: downloaded };
}

export async function openOrShareFile(params: {
  apiPath: string;
  fileName: string;
  mimeType: string;
  title: string;
  preferPreview?: boolean;
}): Promise<void> {
  const { uri, file } = await downloadAuthFile(params.apiPath, params.fileName);

  if (Platform.OS === 'web') {
    window.open(uri, '_blank', 'noopener,noreferrer');
    return;
  }

  if (params.preferPreview && file) {
    try {
      const canPreview = await File.canPreview(file);
      if (canPreview) {
        await File.preview(file, {
          title: params.title,
          mimeType: params.mimeType,
        });
        return;
      }
    } catch {
      // fallback ke share sheet jika viewer bawaan tidak tersedia
    }
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: params.mimeType,
      dialogTitle: params.title,
    });
  } else {
    throw new Error('Perangkat ini tidak mendukung fitur buka/bagikan berkas.');
  }
}
