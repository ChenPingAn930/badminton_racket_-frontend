import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeSearchParams, useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { GradientButton } from '@/components/GlassButton';
import { createStyles } from './styles';
import { getVenueDetail } from '@/services/api';
import type { Venue } from '@/types';

export default function VenueDetailScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useSafeSearchParams<{ id: number }>();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [parsedBusinessHours, setParsedBusinessHours] = useState<{ open: string; close: string } | null>(null);
  const [parsedImagesList, setParsedImagesList] = useState<string[]>([]);

  const venueId = params.id;

  const fetchVenue = useCallback(async () => {
    if (!venueId) return;
    try {
      const response = await getVenueDetail(venueId);
      if (response.code === 200 && response.data) {
        const venueData = response.data;
        setVenue(venueData);
        
        // 解析 businessHours（可能是 JSON 字符串）
        if (typeof venueData.businessHours === 'string') {
          try {
            const parsed = JSON.parse(venueData.businessHours);
            setParsedBusinessHours(parsed);
          } catch (e) {
            console.error('Failed to parse businessHours:', e);
            setParsedBusinessHours(null);
          }
        } else {
          setParsedBusinessHours(venueData.businessHours as any);
        }
        
        // 解析 imagesList（可能是 JSON 字符串）
        if (typeof venueData.imagesList === 'string') {
          try {
            const parsed = JSON.parse(venueData.imagesList);
            setParsedImagesList(Array.isArray(parsed) ? parsed : []);
          } catch (e) {
            console.error('Failed to parse imagesList:', e);
            setParsedImagesList([]);
          }
        } else {
          setParsedImagesList(Array.isArray(venueData.imagesList) ? venueData.imagesList : []);
        }
      }
    } catch (error) {
      console.error('Failed to fetch venue:', error);
    } finally {
      setLoading(false);
    }
  }, [venueId]);

  useEffect(() => {
    fetchVenue();
  }, [fetchVenue]);

  const handleBook = useCallback(() => {
    if (venue) {
      router.push('/booking', { id: venue.id });
    }
  }, [venue, router]);

  if (loading) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
      </Screen>
    );
  }

  if (!venue) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>场馆不存在</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <DecorativeBackground>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 封面图 */}
          <Image
            source={{ uri: venue.coverImage || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=400&h=300&fit=crop' }}
            style={styles.coverImage}
          />

          {/* 信息卡片 */}
          <View style={styles.infoSection}>
            <GlassCard style={styles.venueCard}>
              <Text style={styles.name}>{venue.name}</Text>
              
              <View style={styles.ratingRow}>
                <Text style={styles.rating}>⭐ {venue.rating?.toFixed(1) || '4.5'}</Text>
                <View style={styles.tagContainer}>
                  {venue.tags && venue.tags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 地址 */}
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="location-dot" size={14} color={theme.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>地址</Text>
                  <Text style={styles.infoValue}>{venue.address}</Text>
                </View>
              </View>

              {/* 营业时间 */}
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="clock" size={14} color={theme.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>营业时间</Text>
                  <Text style={styles.infoValue}>
                    {parsedBusinessHours?.open || '09:00'} - {parsedBusinessHours?.close || '22:00'}
                  </Text>
                </View>
              </View>

              {/* 价格 */}
              <View style={[styles.infoRow, styles.infoRowLast]}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="yen-sign" size={14} color={theme.primary} />
                </View>
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>参考价格</Text>
                  <Text style={styles.infoValue}>¥{venue.pricePerHour}/小时</Text>
                </View>
              </View>
            </GlassCard>

            {/* 简介 */}
            {venue.description && (
              <GlassCard style={{ marginBottom: Spacing.lg }}>
                <Text style={styles.sectionTitle}>场馆简介</Text>
                <Text style={{ fontSize: 14, color: theme.textSecondary, lineHeight: 22 }}>
                  {venue.description}
                </Text>
              </GlassCard>
            )}

            {/* 图册 */}
            {parsedImagesList && parsedImagesList.length > 0 && (
              <View style={styles.gallerySection}>
                <Text style={styles.sectionTitle}>场馆图片</Text>
                <View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.galleryScroll}
                  >
                    {parsedImagesList.map((img, index) => (
                      <Image key={index} source={{ uri: img }} style={styles.galleryImage} />
                    ))}
                  </ScrollView>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* 底部按钮 */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.priceInfo}>
            <Text style={styles.priceLabel}>参考价格</Text>
            <Text style={styles.price}>¥{venue.pricePerHour}/h</Text>
          </View>
          <GradientButton title="预约场地" onPress={handleBook} style={styles.bookButton} />
        </View>
      </DecorativeBackground>
    </Screen>
  );
}

import { Spacing } from '@/constants/theme';
