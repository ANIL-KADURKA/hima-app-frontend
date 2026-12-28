import type { ReactNode } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';

type IconBubbleProps = {
  children: ReactNode;
  color: ColorValue;
  size: number;
};

export function IconBubble({ children, color, size }: IconBubbleProps) {
  return (
    <View
      style={[
        styles.bubble,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { alignItems: 'center', justifyContent: 'center' },
});
