import { StyleSheet, View, ViewProps } from 'react-native';

import { MouhTheme } from '@/constants/mouh-theme';

type CardProps = ViewProps & {
  padding?: number;
  marginBottom?: number;
  bordered?: boolean;
};

export function Card({ children, style, padding = 18, marginBottom, bordered = true, ...props }: CardProps) {
  return (
    <View
      style={[
        styles.container,
        bordered && styles.bordered,
        padding ? { padding } : {},
        marginBottom ? { marginBottom } : {},
        style,
      ]}
      {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: MouhTheme.panel,
    borderRadius: 24,
  },
  bordered: {
    borderWidth: 1,
    borderColor: MouhTheme.line,
  },
});
