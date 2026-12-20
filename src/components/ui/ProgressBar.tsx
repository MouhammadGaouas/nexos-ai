import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, ViewProps } from 'react-native';

type ProgressBarProps = ViewProps & {
  progress: number;
  height?: number;
};

export function ProgressBar({ progress, height = 7, style, ...props }: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, progress));
  return (
    <View style={[styles.track, { height }, style]} {...props}>
      <LinearGradient
        colors={['#7C3AED', '#A855F7', '#D946EF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { width: `${width}%` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 8,
  },
});
