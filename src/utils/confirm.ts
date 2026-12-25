import { Alert, Platform } from 'react-native';

import { t } from '@/i18n';

type ConfirmDestructiveOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
};

export function confirmDestructive(
  { title, message, confirmLabel = t('common.delete') }: ConfirmDestructiveOptions,
  onConfirm: () => void
) {
  if (Platform.OS === 'web') {
    const webGlobal = globalThis as typeof globalThis & { confirm?: (message?: string) => boolean };
    if (!webGlobal.confirm || webGlobal.confirm(message)) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: t('common.cancel'), style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
