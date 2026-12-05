import { StyleSheet, Text, View, useColorScheme } from 'react-native';

export type Status =
  | 'online'
  | 'offline'
  | 'pending'
  | 'synced'
  | 'failed'
  | 'requires-review';

interface StatusBadgeProps {
  status: Status;
}

const labels: Record<Status, string> = {
  online: 'متصل',
  offline: 'غير متصل',
  pending: 'قيد الانتظار',
  synced: 'متزامن',
  failed: 'فشل',
  'requires-review': 'مراجعة مطلوبة',
};

const colors = {
  online: '#28a745',
  offline: '#6c757d',
  pending: '#ffc107',
  synced: '#17a2b8',
  failed: '#dc3545',
  'requires-review': '#fd7e14',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const dark = useColorScheme() === 'dark';
  const background = dark ? '#222' : '#fff';
  const textColor = dark ? '#fff' : '#000';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors[status], borderColor: background },
      ]}
    >
      <Text style={[styles.text, { color: textColor }]}>{labels[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});