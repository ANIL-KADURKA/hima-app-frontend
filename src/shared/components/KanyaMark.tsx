import { Image } from 'react-native';

export function KanyaMark({ size }: { size: number }) {
  return (
    <Image
      source={require('../../../assets/kanya-mark.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessible={false}
    />
  );
}
