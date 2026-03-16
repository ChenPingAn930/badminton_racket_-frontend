import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';

const { width, height } = Dimensions.get('window');

interface DecorativeBackgroundProps {
  children?: React.ReactNode;
}

export function DecorativeBackground({ children }: DecorativeBackgroundProps) {
  const { isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* 背景渐变 */}
      <LinearGradient
        colors={isDark ? ['#1A1A1A', '#2A2A2A', '#1A1A1A'] : ['#FFF7ED', '#FFF4F0', '#FFE5DB']}
        style={StyleSheet.absoluteFill}
      />

      {/* 装饰光斑 - 左上 */}
      <View
        style={[
          styles.orb,
          styles.orbTopLeft,
          {
            backgroundColor: '#FF6B35',
          },
        ]}
      />

      {/* 装饰光斑 - 右下 */}
      <View
        style={[
          styles.orb,
          styles.orbBottomRight,
          {
            backgroundColor: '#FF8C5A',
          },
        ]}
      />

      {/* 装饰光斑 - 中右 */}
      <View
        style={[
          styles.orbSmall,
          styles.orbCenterRight,
          {
            backgroundColor: '#FFAB76',
          },
        ]}
      />

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orb: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.15,
  },
  orbSmall: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    opacity: 0.1,
  },
  orbTopLeft: {
    top: -60,
    left: -60,
  },
  orbBottomRight: {
    bottom: 100,
    right: -80,
  },
  orbCenterRight: {
    top: height * 0.3,
    right: -40,
  },
});
