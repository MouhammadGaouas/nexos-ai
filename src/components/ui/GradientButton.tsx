import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { Orb } from '@/components/ui/Orb';

type GradientButtonProps = {
  title: string;
  onPress: () => void;
  showOrb?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function GradientButton({ title, onPress, showOrb = true, style }: GradientButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, style, pressed && styles.pressed]}>
      <LinearGradient
        colors={['#D8B4FE', '#8B5CF6', '#C084FC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.border}>
        <View style={styles.inner}>
          <LinearGradient
            colors={['rgba(88, 28, 135, 0.94)', 'rgba(124, 58, 237, 0.94)', 'rgba(168, 85, 247, 0.9)']}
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
          <Text style={styles.title}>{title}</Text>
          {showOrb ? (
            <View style={styles.orbSlot}>
              <Orb size={44} />
            </View>
          ) : (
            <View style={styles.iconSlot}>
              <Ionicons name="arrow-forward" size={18} color={MouhTheme.text} />
            </View>
          )}
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 34,
    shadowColor: '#A855F7',
    shadowOpacity: 0.5,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  border: {
    borderRadius: 34,
    padding: 1.5,
  },
  inner: {
    height: 64,
    borderRadius: 32.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 52,
    paddingRight: 8,
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '52%',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 16,
    letterSpacing: 0.1,
  },
  orbSlot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(196, 181, 253, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  iconSlot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
});
