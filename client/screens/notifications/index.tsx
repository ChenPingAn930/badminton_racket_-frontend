import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { createStyles } from './styles';
import { getNotifications, markNotificationRead } from '@/services/api';
import type { Notification } from '@/types';

// 通知类型图标映射
const NOTIFICATION_TYPE_MAP: Record<number, { icon: string; iconStyle: string }> = {
  1: { icon: 'table-tennis-paddle-ball', iconStyle: 'iconGame' },
  2: { icon: 'calendar-check', iconStyle: 'iconBooking' },
  3: { icon: 'bell', iconStyle: 'iconSystem' },
};

// 时间格式化
const formatTime = (timeStr: string): string => {
  const date = new Date(timeStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return timeStr.split('T')[0];
};

export default function NotificationsScreen() {
  const { theme, isDark } = useTheme();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await getNotifications({
        pageNum: 1,
        pageSize: 50,
      });
      if (response.code === 200 && response.data) {
        setNotifications(response.data.list || []);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchNotifications();
    }, [fetchNotifications])
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, [fetchNotifications]);

  const handleNotificationPress = useCallback(async (notification: Notification) => {
    // 标记为已读
    if (!notification.isRead) {
      try {
        await markNotificationRead(notification.id);
        setNotifications(prev => 
          prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n)
        );
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }

    // 跳转到相关页面
    if (notification.relatedId) {
      if (notification.type === 1) {
        router.push('/game-detail', { id: notification.relatedId });
      }
      // 其他类型跳转...
    }
  }, [router]);

  const renderNotificationIcon = (type: number) => {
    const info = NOTIFICATION_TYPE_MAP[type] || { icon: 'bell', iconStyle: 'iconSystem' };
    
    const iconBgStyles: Record<string, any> = {
      iconGame: styles.iconGame,
      iconBooking: styles.iconBooking,
      iconSystem: styles.iconSystem,
    };
    const iconBgStyle = iconBgStyles[info.iconStyle] || styles.iconSystem;

    return (
      <View style={[styles.notificationIcon, iconBgStyle]}>
        <FontAwesome6 name={info.icon} size={16} color={theme.primary} />
      </View>
    );
  };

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
          {loading ? (
            <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
          ) : notifications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <FontAwesome6 name="bell-slash" size={48} color={theme.textMuted} />
              <Text style={styles.emptyText}>暂无消息通知</Text>
            </View>
          ) : (
            notifications.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                onPress={() => handleNotificationPress(notification)}
                activeOpacity={0.7}
              >
                <GlassCard 
                  style={
                    notification.isRead 
                      ? styles.notificationCard 
                      : [styles.notificationCard, styles.notificationUnread]
                  }
                >
                  <View style={styles.notificationHeader}>
                    {renderNotificationIcon(notification.type)}
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    <Text style={styles.notificationTime}>{formatTime(notification.createTime)}</Text>
                  </View>
                  <View style={styles.notificationBody}>
                    <Text style={styles.notificationContent}>{notification.content}</Text>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </DecorativeBackground>
    </Screen>
  );
}
