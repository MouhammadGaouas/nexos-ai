import { StyleSheet, View, ViewProps } from 'react-native';

type ScreenContainerProps = ViewProps & {
  paddingBottom?: number;
};

export function ScreenContainer({ children, style, paddingBottom = 30, ...props }: ScreenContainerProps) {
  return (
    <View style={[styles.container, { paddingBottom }, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
});
