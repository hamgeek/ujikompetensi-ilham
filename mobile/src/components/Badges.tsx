import { Text, View } from 'react-native';

import { JENIS_LABEL, PRIORITAS_CONFIG, STATUS_CONFIG } from '@/lib/format';
import type { JenisPermintaan, PrioritasPermintaan, StatusPermintaan } from '@/types/api';

export function StatusBadge({ status }: { status: StatusPermintaan }) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status,
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    dotColor: '#64748b',
  };

  return (
    <View className={`flex-row items-center self-start rounded-full px-2.5 py-1 ${cfg.bgClass}`}>
      <View
        className="mr-1.5 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: cfg.dotColor }}
      />
      <Text className={`text-xs font-semibold ${cfg.textClass}`}>{cfg.label}</Text>
    </View>
  );
}

export function PrioritasBadge({ prioritas }: { prioritas: PrioritasPermintaan | null }) {
  if (!prioritas) {
    return (
      <View className="self-start rounded-full bg-slate-100 px-2.5 py-1">
        <Text className="text-xs font-medium text-slate-500">Belum ditetapkan</Text>
      </View>
    );
  }

  const cfg = PRIORITAS_CONFIG[prioritas];
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${cfg.bgClass}`}>
      <Text className={`text-xs font-semibold ${cfg.textClass}`}>{cfg.label}</Text>
    </View>
  );
}

export function JenisBadge({ jenis }: { jenis: JenisPermintaan }) {
  return (
    <View className="self-start rounded-full bg-slate-100 px-2.5 py-1">
      <Text className="text-xs font-medium text-slate-700">{JENIS_LABEL[jenis] ?? jenis}</Text>
    </View>
  );
}
