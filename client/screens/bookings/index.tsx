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
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { createStyles } from './styles';
import { getMyOrders } from '@/services/api';
import type { Order } from '@/types';
import { useSafeRouter } from '@/hooks/useSafeRouter';

// 订单状态映射
const ORDER_STATUS_MAP: Record<number, { label: string; styleKey: string }> = {
  0: { label: '待支付', styleKey: 'pending' },
  1: { label: '已支付', styleKey: 'paid' },
  2: { label: '已取消', styleKey: 'cancelled' },
  3: { label: '已退款', styleKey: 'refunded' },
  4: { label: '已完成', styleKey: 'completed' },
};

export default function BookingsScreen() {
  const { theme, isDark } = useTheme();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      const response = await getMyOrders({
        pageNum: 1,
        pageSize: 20,
      });
      if (response.code === 200 && response.data) {
        setOrders(response.data.records || []);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchOrders();
    }, [fetchOrders])
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrders();
  }, [fetchOrders]);

  // 处理订单点击，跳转到订单详情页面
  const handleOrderPress = useCallback((orderNo: string) => {
    router.push('/booking-order', { orderNo });
  }, [router]);

  const renderStatusBadge = (status: number) => {
    const statusInfo = ORDER_STATUS_MAP[status] || { label: '未知', styleKey: 'pending' };
    const statusStyles: Record<string, any> = {
      pending: { bg: styles.statusPending, text: styles.statusPendingText },
      paid: { bg: styles.statusPaid, text: styles.statusPaidText },
      cancelled: { bg: styles.statusCancelled, text: styles.statusCancelledText },
      refunded: { bg: styles.statusRefunded, text: styles.statusRefundedText },
    };
    const style = statusStyles[statusInfo.styleKey];

    return (
      <View style={[styles.statusBadge, style.bg]}>
        <Text style={[styles.statusText, style.text]}>{statusInfo.label}</Text>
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
          ) : orders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <FontAwesome6 name="calendar-check" size={48} color={theme.textMuted} />
              <Text style={styles.emptyText}>暂无预约记录</Text>
            </View>
          ) : (
            orders.map((order) => (
              <TouchableOpacity
                key={order.id}
                onPress={() => handleOrderPress(order.orderNo)}
                activeOpacity={0.7}
              >
                <GlassCard style={styles.bookingCard}>
                  {/* 头部：日期 + 状态 */}
                  <View style={styles.bookingHeader}>
                    <Text style={styles.bookingDate}>{order.bookingDate}</Text>
                    {renderStatusBadge(order.status)}
                  </View>

                  {/* 内容 */}
                  <View style={styles.bookingBody}>
                    <Text style={styles.courtName}>{order.courtName}</Text>
                    <View style={styles.timeRow}>
                      <FontAwesome6 name="clock" size={14} color={theme.textMuted} style={styles.timeIcon} />
                      <Text style={styles.timeText}>
                        {order.startTime} - {order.endTime}
                      </Text>
                    </View>
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>订单金额</Text>
                      <Text style={styles.priceValue}>¥{order.totalPrice.toFixed(2)}</Text>
                    </View>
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
