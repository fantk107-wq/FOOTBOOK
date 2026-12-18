import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { theme } from '../../theme';

interface SkeletonBoxProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonBox({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonBoxProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: '#E2E8F0', opacity },
        style,
      ]}
    />
  );
}

// Squelette complet d'une carte de terrain (reproduit la structure de index.tsx)
export function TerrainCardSkeleton({ isDesktop }: { isDesktop?: boolean }) {
  return (
    <View style={[styles.card, isDesktop && styles.cardDesktop]}>
      <SkeletonBox height={160} borderRadius={0} />
      <View style={styles.body}>
        <SkeletonBox width="70%" height={18} />
        <View style={{ height: 8 }} />
        <SkeletonBox width="50%" height={14} />
        <View style={styles.footer}>
          <SkeletonBox width="35%" height={18} />
          <SkeletonBox width={34} height={34} borderRadius={17} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardDesktop: {
    width: '48.8%',
  },
  body: {
    padding: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
});