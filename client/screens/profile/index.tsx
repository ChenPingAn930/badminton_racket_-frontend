import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { LevelBadge } from '@/components/LevelBadge';
import { EditProfileModal } from '@/components/profile';
import { createStyles } from './styles';

const MENU_ITEMS = [
  {
    section: '约球管理',
    items: [
      { icon: 'calendar-plus', label: '我发起的', route: '/my-games?type=publish' },
      { icon: 'users', label: '我加入的', route: '/my-games?type=join' },
    ],
  },
  {
    section: '预约管理',
    items: [
      { icon: 'calendar-check', label: '我的订单', route: '/bookings' },
    ],
  },
  {
    section: '其他',
    items: [
      { icon: 'bell', label: '消息通知', route: '/notifications' },
      { icon: 'gear', label: '设置', route: '/settings' },
    ],
  },
];

export default function ProfileScreen() {
  const { theme, isDark } = useTheme();
  const { user, logout, refreshUser, isAuthenticated } = useAuth();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [editModalVisible, setEditModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        refreshUser();
      }
    }, [isAuthenticated, refreshUser])
  );

  const handleLogout = useCallback(() => {
    Alert.alert('退出登录', '确定要退出登录吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  }, [logout, router]);

  const handleMenuPress = useCallback((route: string) => {
    router.navigate(route as any);
  }, [router]);

  const handleEditProfile = useCallback(() => {
    setEditModalVisible(true);
  }, []);

  const handleEditSuccess = useCallback(() => {
    refreshUser();
  }, [refreshUser]);

  // 未登录状态显示登录引导
  if (!user) {
    return (
      <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
        <DecorativeBackground>
          <View style={styles.unauthorizedContainer}>
            <GlassCard style={styles.unauthorizedCard}>
              <FontAwesome6 name="user" size={60} color={theme.primary} />
              <Text style={styles.unauthorizedTitle}>请先登录</Text>
              <Text style={styles.unauthorizedDesc}>登录后查看个人信息和更多功能</Text>
              <TouchableOpacity
                style={styles.loginButton}
                onPress={() => router.replace('/login')}
              >
                <Text style={styles.loginButtonText}>立即登录</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>
        </DecorativeBackground>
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
          {/* 用户信息卡片 */}
          <TouchableOpacity onPress={handleEditProfile} activeOpacity={0.8}>
            <GlassCard style={styles.userCard}>
              <View style={styles.avatarContainer}>
                <Image
                  source={{ uri: user.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=160&h=160&fit=crop' }}
                  style={styles.avatar}
                />
                <View style={styles.editIcon}>
                  <FontAwesome6 name="pen" size={10} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.nickname}>{user.nickname}</Text>
              {user.phone && (
                <Text style={styles.phone}>{user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}</Text>
              )}
              {user.badmintonLevel > 0 && <LevelBadge level={user.badmintonLevel} size="large" />}
              
              {/* 城市/学校信息 */}
              {(user.city || user.school) && (
                <View style={styles.locationRow}>
                  <FontAwesome6 name="location-dot" size={12} color={theme.textMuted} style={{ marginRight: 4 }} />
                  <Text style={styles.locationText}>
                    {user.city && user.district ? `${user.city}${user.district}` : user.city || user.school}
                  </Text>
                </View>
              )}
              
              {/* 统计数据 */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{user.totalMatches}</Text>
                  <Text style={styles.statLabel}>总场次</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{user.winCount}</Text>
                  <Text style={styles.statLabel}>胜场</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{(user.winRate * 100).toFixed(0)}%</Text>
                  <Text style={styles.statLabel}>胜率</Text>
                </View>
              </View>
              
              {/* 编辑提示 */}
              <View style={styles.editHint}>
                <FontAwesome6 name="pen-to-square" size={12} color={theme.textMuted} style={{ marginRight: 4 }} />
                <Text style={styles.editHintText}>点击编辑个人信息</Text>
              </View>
            </GlassCard>
          </TouchableOpacity>

          {/* 菜单列表 */}
          {MENU_ITEMS.map((section) => (
            <View key={section.section} style={styles.menuSection}>
              <Text style={styles.sectionTitle}>{section.section}</Text>
              <GlassCard style={{ padding: 0 }}>
                {section.items.map((item, index) => (
                  <TouchableOpacity
                    key={item.label}
                    style={[styles.menuItem, index === section.items.length - 1 && styles.menuItemLast]}
                    onPress={() => handleMenuPress(item.route)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuIcon}>
                      <FontAwesome6 name={item.icon} size={16} color={theme.primary} />
                    </View>
                    <Text style={styles.menuText}>{item.label}</Text>
                    <FontAwesome6 name="chevron-right" size={14} color={theme.textMuted} style={styles.menuArrow} />
                  </TouchableOpacity>
                ))}
              </GlassCard>
            </View>
          ))}

          {/* 退出登录按钮 */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>退出登录</Text>
          </TouchableOpacity>
        </ScrollView>
      </DecorativeBackground>

      {/* 编辑个人信息弹窗 */}
      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        user={user}
        onSuccess={handleEditSuccess}
      />
    </Screen>
  );
}
