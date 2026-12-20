import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, PressableProps, StyleSheet, Text, type TextStyle, type ViewStyle } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';

type ButtonProps = PressableProps & {
  title: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
};

export function Button({ title, style, textStyle, disabled, ...props }: ButtonProps) {
  return (
    <Pressable disabled={disabled} style={[styles.container, style]} {...props}>
      <LinearGradient
        colors={disabled ? ['#2A2138', '#241C31'] : ['#7C3AED', '#A855F7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.22)', 'rgba(255, 255, 255, 0)']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.sheen}
      />
      <Text style={[styles.text, disabled && styles.disabledText, textStyle]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  text: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 15,
  },
  disabledText: {
    color: MouhTheme.muted,
  },
});
