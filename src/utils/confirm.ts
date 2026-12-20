import { Alert, Platform } from 'react-native';

type ConfirmDestructiveOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
};

export function confirmDestructive(
  { title, message, confirmLabel = 'Delete' }: ConfirmDestructiveOptions,
  onConfirm: () => void
) {
  if (Platform.OS === 'web') {
    const webGlobal = globalThis as typeof globalThis & { confirm?: (message?: string) => boolean };
    if (!webGlobal.confirm || webGlobal.confirm(message)) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
