import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GameCard } from '@/components/GameCard';
import { createStyles } from './styles';
import { getPublishedGames, getJoinedGames } from '@/services/api';
import type { Game } from '@/types';

type TabType = 'publish' | 'join';

export default function MyGamesScreen() {
  const { theme, isDark } = useTheme();
  const router = useSafeRouter();
  const params = useSafeSearchParams<{ type?: string }>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const initialTab: TabType = params.type === 'join' ? 'join' : 'publish';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchGames = useCallback(async () => {
    try {
      const params = {
        pageNum: 1,
        pageSize: 20,
      };
      
      let response;
      if (activeTab === 'publish') {
        // 获取我发起的约球
        response = await getPublishedGames(params);
      } else {
        // 获取我加入的约球
        response = await getJoinedGames(params);
      }
      
      if (response.code === 200 && response.data) {
        setGames((response.data as any).records || (response.data as any).list || []);
      }
    } catch (error) {
      console.error('Failed to fetch my games:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchGames();
    }, [fetchGames])
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchGames();
  }, [fetchGames]);

  const handleGamePress = useCallback((game: Game) => {
    router.push('/game-detail', { id: game.id });
  }, [router]);

  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab);
    setLoading(true);
  }, []);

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
          {/* 顶部Tab */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'publish' && styles.tabButtonActive]}
              onPress={() => handleTabChange('publish')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'publish' && styles.tabButtonTextActive]}>
                我发起的
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'join' && styles.tabButtonActive]}
              onPress={() => handleTabChange('join')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'join' && styles.tabButtonTextActive]}>
                我加入的
              </Text>
            </TouchableOpacity>
          </View>

          {/* 列表 */}
          {loading ? (
            <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
          ) : games.length === 0 ? (
            <View style={styles.emptyContainer}>
              <FontAwesome6 
                name={activeTab === 'publish' ? 'calendar-plus' : 'users'} 
                size={48} 
                color={theme.textMuted} 
              />
              <Text style={styles.emptyText}>
                {activeTab === 'publish' ? '暂无发起的约球' : '暂无加入的约球'}
              </Text>
            </View>
          ) : (
            games.map((game) => (
              <GameCard key={game.id} game={game} onPress={() => handleGamePress(game)} />
            ))
          )}
        </ScrollView>
      </DecorativeBackground>
    </Screen>
  );
}
