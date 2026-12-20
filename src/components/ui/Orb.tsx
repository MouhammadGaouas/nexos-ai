import { Image } from 'expo-image';

type OrbProps = {
  size?: number;
};

export function Orb({ size = 36 }: OrbProps) {
  return (
    <Image
      source={require('../../../assets/images/orb.png')}
      style={{ width: size, height: size }}
      contentFit="contain"
    />
  );
}
