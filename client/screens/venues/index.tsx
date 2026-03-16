import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { VenueCard } from '@/components/VenueCard';
import { createStyles } from './styles';
import { getVenueList } from '@/services/api';
import type { Venue } from '@/types';

export default function VenuesScreen() {
  const { theme, isDark } = useTheme();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');

  const fetchVenues = useCallback(async () => {
    try {
      const response = await getVenueList({
        pageNum: 1,
        pageSize: 20,
        keyword: searchText.trim() || undefined,
      });
      if (response.code === 200 && response.data) {
        setVenues(response.data.records || []);
      }
    } catch (error) {
      console.error('Failed to fetch venues:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchText]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchVenues();
    }, [fetchVenues])
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchVenues();
  }, [fetchVenues]);

  const handleVenuePress = useCallback((venue: Venue) => {
    router.push('/venue-detail', { id: venue.id });
  }, [router]);

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <DecorativeBackground>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.primary} />
          }
        >
          {/* 标题 */}
          <Text style={styles.sectionTitle}>🏸 附近场馆</Text>

          {/* 搜索栏 */}
          <View style={styles.searchContainer}>
            <GlassCard style={{ padding: 0 }}>
              <View style={styles.searchBar}>
                <FontAwesome6 name="magnifying-glass" size={16} color={theme.textMuted} style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="搜索场馆名称、地址..."
                  placeholderTextColor={theme.textMuted}
                  value={searchText}
                  onChangeText={setSearchText}
                  onSubmitEditing={() => fetchVenues()}
                />
              </View>
            </GlassCard>
          </View>

          {/* 场馆列表 */}
          {loading ? (
            <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
          ) : venues.length === 0 ? (
            <View style={styles.emptyContainer}>
              <FontAwesome6 name="location-dot" size={48} color={theme.textMuted} />
              <Text style={styles.emptyText}>暂无场馆信息</Text>
            </View>
          ) : (
            venues.map((venue) => (
              <VenueCard key={venue.id} venue={venue} onPress={() => handleVenuePress(venue)} />
            ))
          )}
        </ScrollView>
      </DecorativeBackground>
    </Screen>
  );
}
