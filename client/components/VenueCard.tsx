import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { GlassCard } from './GlassCard';
import { BorderRadius, Spacing } from '@/constants/theme';
import type { Venue } from '@/types';

interface VenueCardProps {
  venue: Venue;
  onPress: () => void;
}

export function VenueCard({ venue, onPress }: VenueCardProps) {
  const { theme } = useTheme();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <GlassCard style={styles.card}>
        <View style={styles.container}>
          {/* 封面图 */}
          <Image
            source={{ uri: venue.coverImage || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=200&h=200&fit=crop' }}
            style={styles.coverImage}
          />

          {/* 信息区域 */}
          <View style={styles.info}>
            <Text style={[styles.name, { color: theme.textPrimary }]} numberOfLines={1}>
              {venue.name}
            </Text>
            
            <View style={styles.ratingRow}>
              <Text style={[styles.rating, { color: theme.primary }]}>
                ⭐ {venue.rating?.toFixed(1) || '4.5'}
              </Text>
              {venue.tags && venue.tags.length > 0 && (
                <View style={styles.tagContainer}>
                  <Text style={[styles.tag, { color: theme.textMuted }]}>
                    {venue.tags[0]}
                  </Text>
                </View>
              )}
            </View>

            <Text style={[styles.address, { color: theme.textSecondary }]} numberOfLines={1}>
              📍 {venue.address}
            </Text>

            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: theme.textMuted }]}>客单价</Text>
              <Text style={[styles.price, { color: theme.primary }]}>¥{venue.pricePerHour}/h</Text>
            </View>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.lg,
  },
  container: {
    flexDirection: 'row',
  },
  coverImage: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.lg,
  },
  info: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: '500',
  },
  tagContainer: {
    marginLeft: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    borderRadius: BorderRadius.sm,
  },
  tag: {
    fontSize: 11,
  },
  address: {
    fontSize: 12,
    marginBottom: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 12,
    marginRight: Spacing.xs,
  },
  price: {
    fontSize: 15,
    fontWeight: '600',
  },
});
