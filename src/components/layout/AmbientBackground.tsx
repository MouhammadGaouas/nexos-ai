import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { MouhTheme } from '@/constants/mouh-theme';

type AmbientBackgroundProps = {
  showMesh?: boolean;
};

export function AmbientBackground({ showMesh = false }: AmbientBackgroundProps) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[MouhTheme.bgDeep, MouhTheme.bg, '#190A2E', '#0E0619']}
        locations={[0, 0.34, 0.68, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={require('../../../assets/images/glow.png')}
        style={styles.glowTop}
        contentFit="contain"
      />
      <Image
        source={require('../../../assets/images/glow.png')}
        style={styles.glowBottom}
        contentFit="contain"
      />
      {showMesh && (
        <Image
          source={require('../../../assets/images/mesh-blob.png')}
          style={styles.mesh}
          contentFit="contain"
        />
      )}
      <LinearGradient
        colors={['rgba(6, 3, 11, 0)', 'rgba(6, 3, 11, 0.55)', 'rgba(6, 3, 11, 0.96)']}
        locations={[0, 0.62, 1]}
        style={styles.bottomFade}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  glowTop: {
    position: 'absolute',
    top: -170,
    right: -190,
    width: 560,
    height: 560,
    opacity: 0.75,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -240,
    left: -220,
    width: 620,
    height: 620,
    opacity: 0.4,
    transform: [{ rotate: '150deg' }],
  },
  mesh: {
    position: 'absolute',
    top: 64,
    right: -138,
    width: 380,
    height: 285,
    opacity: 0.36,
    transform: [{ rotate: '-14deg' }],
  },
  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
  },
});
