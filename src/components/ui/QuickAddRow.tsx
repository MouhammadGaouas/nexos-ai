import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Input } from '@/components/ui/Input';
import { NexosTheme } from '@/constants/nexos-theme';

type QuickAddRowProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder: string;
  addLabel: string;
  inputTestID?: string;
  addTestID?: string;
};

export function QuickAddRow({
  value,
  onChangeText,
  onSubmit,
  placeholder,
  addLabel,
  inputTestID,
  addTestID,
}: QuickAddRowProps) {
  return (
    <View style={styles.row}>
      <Input
        testID={inputTestID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        onSubmitEditing={onSubmit}
        returnKeyType="done"
        style={styles.input}
      />
      <Pressable
        testID={addTestID}
        accessibilityRole="button"
        accessibilityLabel={addLabel}
        onPress={onSubmit}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
        <MaterialIcons name="add" size={20} color={NexosTheme.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    height: 48,
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primary,
  },
  pressed: {
    opacity: 0.88,
  },
});
