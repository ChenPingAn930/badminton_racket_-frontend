import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { GameCard } from '@/components/GameCard';
import { FilterModal, FilterValues } from '@/components/filter';
import { createStyles } from './styles';
import { getGameList } from '@/services/api';
import { getCityByCode, CITY_DATA, CityItem } from '@/data/cities';
import type { Game } from '@/types';

export default function HomeScreen() {
  const { theme, isDark } = useTheme();
  const router = useSafeRouter();
  const { user } = useAuth();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  
  // 获取用户城市编号
  const getUserCityCode = useCallback(() => {
    if (user?.city && user?.district) {
      // 从城市数据中查找对应的城市编号
      const cityName = `${user.city}${user.district}`;
      const city = CITY_DATA.find(
        (c: CityItem) => c.fullName === cityName || 
        (c.city === user.city && c.name === user.district)
      );
      return city?.code;
    }
    return undefined;
  }, [user]);

  // 筛选条件
  const [filters, setFilters] = useState<FilterValues>({
    cityCode: getUserCityCode(), // 初始化时使用用户的 cityCode
    cityName: user?.city && user?.district ? `${user.city}${user.district}` : undefined,
    startDate: new Date().toISOString().split('T')[0], // 默认今天
    minLevel: 1,
  });

  const fetchGames = useCallback(async () => {
    // 检查是否有城市信息
    if (!filters.cityCode && !user?.city) {
      setLoading(false);
      return;
    }

    try {
      const response = await getGameList({
        pageNum: 1,
        pageSize: 20,
        startDate: filters.startDate,
        minLevel: (filters.minLevel ?? 1) > 1 ? filters.minLevel : undefined,
        city: filters.cityCode || getUserCityCode(),
      });
      if (response.code === 200 && response.data) {
        setGames((response.data as any).records || (response.data as any).list || []);
      }
    } catch (error) {
      console.error('Failed to fetch games:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters, user, getUserCityCode]);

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

  const handlePublishPress = useCallback(() => {
    router.push('/game-publish');
  }, [router]);

  const handleOpenFilter = useCallback(() => {
    // 检查用户是否设置了城市
    if (!user?.city && !filters.cityCode) {
      Alert.alert(
        '提示',
        '请先设置您的城市信息',
        [
          { text: '取消', style: 'cancel' },
          { text: '去设置', onPress: () => router.navigate('/profile') },
        ]
      );
      return;
    }
    setFilterModalVisible(true);
  }, [user, filters.cityCode, router]);

  const handleFilterConfirm = useCallback((values: FilterValues) => {
    setFilters(values);
    setLoading(true);
  }, []);

  // 生成筛选条件展示文本
  const getFilterDisplayText = useCallback(() => {
    const parts: string[] = [];
    
    if (filters.cityName) {
      parts.push(filters.cityName);
    }
    
    if (filters.startDate) {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const dayAfter = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
      
      let dateText = filters.startDate;
      if (filters.startDate === today) dateText = '今天';
      else if (filters.startDate === tomorrow) dateText = '明天';
      else if (filters.startDate === dayAfter) dateText = '后天';
      
      parts.push(dateText);
    }
    
    if (filters.minLevel && filters.minLevel > 1) {
      parts.push(`最低${filters.minLevel}级`);
    }
    
    return parts.join(' | ') || '筛选条件';
  }, [filters]);

  const filteredGames = useMemo(() => {
    if (!searchText.trim()) return games;
    const search = searchText.toLowerCase();
    return games.filter(
      (game) =>
        game.title.toLowerCase().includes(search) ||
        game.courtName.toLowerCase().includes(search) ||
        game.publisherNickname.toLowerCase().includes(search)
    );
  }, [games, searchText]);

  // 检查是否需要提示设置城市
  const shouldPromptCitySetup = !user?.city && !filters.cityCode;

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
          {/* 搜索栏 */}
          <View style={styles.searchContainer}>
            <GlassCard style={{ padding: 0 }}>
              <View style={styles.searchBar}>
                <FontAwesome6 name="magnifying-glass" size={16} color={theme.textMuted} style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="搜索约球、场馆..."
                  placeholderTextColor={theme.textMuted}
                  value={searchText}
                  onChangeText={setSearchText}
                />
                {/* 筛选按钮 */}
                <TouchableOpacity style={styles.filterButton} onPress={handleOpenFilter}>
                  <FontAwesome6 
                    name="sliders" 
                    size={16} 
                    color={filters.cityCode || (filters.minLevel ?? 1) > 1 ? theme.primary : theme.textSecondary} 
                  />
                </TouchableOpacity>
              </View>
            </GlassCard>
          </View>

          {/* 已选筛选条件展示 */}
          {(filters.cityCode || (filters.minLevel ?? 1) > 1) && (
            <View style={styles.filterDisplayContainer}>
              <TouchableOpacity 
                style={styles.filterDisplayBar}
                onPress={handleOpenFilter}
              >
                <FontAwesome6 name="filter" size={12} color={theme.primary} style={{ marginRight: 6 }} />
                <Text style={styles.filterDisplayText}>{getFilterDisplayText()}</Text>
                <FontAwesome6 name="xmark" size={12} color={theme.textMuted} style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          )}

          {/* 提示设置城市 */}
          {shouldPromptCitySetup && !loading && (
            <View style={styles.promptContainer}>
              <GlassCard>
                <View style={styles.promptContent}>
                  <FontAwesome6 name="location-dot" size={24} color={theme.primary} />
                  <Text style={styles.promptTitle}>设置您的城市</Text>
                  <Text style={styles.promptDesc}>设置城市后，即可查看附近的约球活动</Text>
                  <TouchableOpacity 
                    style={styles.promptButton}
                    onPress={() => router.navigate('/profile')}
                  >
                    <Text style={styles.promptButtonText}>去设置</Text>
                  </TouchableOpacity>
                </View>
              </GlassCard>
            </View>
          )}

          {/* 约球列表 */}
          {loading ? (
            <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
          ) : shouldPromptCitySetup ? null : filteredGames.length === 0 ? (
            <View style={styles.emptyContainer}>
              <FontAwesome6 name="table-tennis-paddle-ball" size={48} color={theme.textMuted} />
              <Text style={styles.emptyText}>暂无约球信息</Text>
            </View>
          ) : (
            filteredGames.map((game) => (
              <GameCard key={game.id} game={game} onPress={() => handleGamePress(game)} />
            ))
          )}
        </ScrollView>

        {/* 悬浮发布按钮 */}
        <TouchableOpacity style={styles.fab} onPress={handlePublishPress}>
          <FontAwesome6 name="plus" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </DecorativeBackground>

      {/* 筛选弹窗 */}
      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onConfirm={handleFilterConfirm}
        initialValues={filters}
        userCityCode={getUserCityCode()}
      />
    </Screen>
  );
}
