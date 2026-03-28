import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome5, FontAwesome6 } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useTheme } from '@/hooks/useTheme';
import { useSafeSearchParams, useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { GradientButton } from '@/components/GlassButton';
import { Spacing } from '@/constants/theme';
import { getOrderDetail, payOrder, cancelOrder } from '@/services/api';
import type { Order } from '@/types';
import { createStyles } from './styles';

// 订单状态映射
const ORDER_STATUS: Record<number, { label: string; color: string; subtext?: string }> = {
  0: { label: '待支付', color: '#FF9500', subtext: '请尽快完成支付' },
  1: { label: '已支付', color: '#34C759', subtext: '支付成功，请按时到场' },
  2: { label: '已取消', color: '#8E8E93', subtext: '订单已取消' },
  3: { label: '已退款', color: '#8E8E93', subtext: '订单已退款' },
  4: { label: '已完成', color: '#34C759', subtext: '订单已完成' },
};

// 支付方式映射
const PAYMENT_METHODS: Record<string, string> = {
  alipay: '支付宝',
  wechat: '微信支付',
};

export default function BookingOrderScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useSafeSearchParams<{ orderNo: string }>();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // 获取订单详情
  const fetchOrderDetail = useCallback(async () => {
    if (!params.orderNo) return;
    try {
      const response = await getOrderDetail(params.orderNo);
      if (response.code === 200 && response.data) {
        setOrder(response.data);
      } else {
        Alert.alert('提示', response.message || '获取订单详情失败');
      }
    } catch (error) {
      console.error('Failed to fetch order detail:', error);
      Alert.alert('错误', '网络错误');
    } finally {
      setLoading(false);
    }
  }, [params.orderNo]);

  useEffect(() => {
    fetchOrderDetail();
  }, [fetchOrderDetail]);

  // 获取订单状态信息
  const statusInfo = useMemo(() => {
    if (!order) return null;
    return ORDER_STATUS[order.status] || { label: '未知状态', color: theme.textMuted };
  }, [order]);

  // 计算实际支付金额（暂不使用优惠券）
  const actualAmount = useMemo(() => {
    if (!order) return 0;
    return order.totalPrice;
  }, [order]);

  // 处理支付
  const handlePay = useCallback(async () => {
    console.log('=== handlePay 被调用 ===');
    
    if (!order) {
      console.error('订单不存在');
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '订单不存在',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    if (actualAmount === 0) {
      Toast.show({
        type: 'info',
        text1: '提示',
        text2: '订单金额为 0，无需支付',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    // 使用浏览器原生 confirm 代替 Alert.alert
    const confirmed = window.confirm(`确认使用${PAYMENT_METHODS[order.paymentMethod || 'alipay']}支付 ￥${actualAmount.toFixed(2)}？`);
    
    if (!confirmed) {
      console.log('用户取消了支付操作');
      return;
    }
    
    console.log('用户确认支付，开始执行支付逻辑');
    setPaying(true);
    try {
      console.log('=== 开始支付 ===');
      console.log('订单号:', order.orderNo);
      console.log('支付方式:', order.paymentMethod || 'alipay');
      
      const response = await payOrder(order.orderNo, order.paymentMethod || 'alipay');
      
      console.log('=== 支付响应 ===');
      console.log('response:', response);
      
      if (response && response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '支付成功',
          text2: response.message || '订单已支付',
          position: 'top',
          visibilityTime: 2000,
          onHidden: () => {
            router.replace('/bookings');
          },
        });
      } else {
        const errorMsg = response?.message || '支付失败，请稍后重试';
        console.error('支付失败:', errorMsg);
        Toast.show({
          type: 'error',
          text1: '支付失败',
          text2: errorMsg,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('支付异常:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '支付失败，请检查网络连接',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setPaying(false);
    }
  }, [order, actualAmount, router]);

  // 处理取消订单
  const handleCancel = useCallback(async () => {
    console.log('=== handleCancel 被调用 ===');
    
    if (!order) {
      console.error('订单不存在');
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '订单不存在',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    // 使用浏览器原生 confirm 代替 Alert.alert
    const confirmed = window.confirm('确定要取消这个订单吗？取消后可能无法恢复。');
    
    if (!confirmed) {
      console.log('用户取消了取消操作');
      return;
    }
    
    console.log('用户确认取消，开始执行取消逻辑');
    setCancelling(true);
    try {
      console.log('=== 开始取消订单 ===');
      console.log('订单号:', order.orderNo);
      
      const response = await cancelOrder(order.orderNo);
      
      console.log('=== 取消订单响应 ===');
      console.log('response:', response);
      
      if (response && response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '取消成功',
          text2: response.message || '订单已取消',
          position: 'top',
          visibilityTime: 2000,
          onHidden: () => {
            router.replace('/bookings');
          },
        });
      } else {
        const errorMsg = response?.message || '取消失败，请稍后重试';
        console.error('取消失败:', errorMsg);
        Toast.show({
          type: 'error',
          text1: '取消失败',
          text2: errorMsg,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('取消订单异常:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '取消失败，请检查网络连接',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setCancelling(false);
    }
  }, [order, router]);

  // 联系场馆
  const handleContactVenue = useCallback(() => {
    Alert.alert(
      '联系场馆',
      '请拨打场馆电话：400-xxx-xxxx',
      [
        {
          text: '取消',
          style: 'cancel',
        },
        {
          text: '拨打',
          onPress: () => {
            Linking.openURL('tel:400xxxxxxx');
          },
        },
      ]
    );
  }, []);

  // 申请退款（实际是取消订单）
  const handleCancelOrder = useCallback(async () => {
    console.log('=== handleCancelOrder 被调用 ===');
    
    if (!order) {
      console.error('订单不存在');
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '订单不存在',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    // 使用浏览器原生 confirm 代替 Alert.alert
    const confirmed = window.confirm('确定要取消这个订单吗？取消后可能无法恢复。');
    
    if (!confirmed) {
      console.log('用户取消了取消操作');
      return;
    }
    
    console.log('用户确认取消，开始执行取消逻辑');
    setCancelling(true);
    try {
      console.log('=== 开始取消订单 ===');
      console.log('订单号:', order.orderNo);
      
      const response = await cancelOrder(order.orderNo);
      
      console.log('=== 取消订单响应 ===');
      console.log('response:', response);
      
      if (response && response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '取消成功',
          text2: response.message || '订单已取消',
          position: 'top',
          visibilityTime: 2000,
          onHidden: () => {
            router.replace('/bookings');
          },
        });
      } else {
        const errorMsg = response?.message || '取消失败，请稍后重试';
        console.error('取消失败:', errorMsg);
        Toast.show({
          type: 'error',
          text1: '取消失败',
          text2: errorMsg,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('取消订单异常:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '取消失败，请检查网络连接',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setCancelling(false);
    }
  }, [order, router]);

  // 再次预约
  const handleRebook = useCallback(() => {
    if (order?.courtId) {
      router.push('/booking', { id: order.courtId });
    }
  }, [order, router]);

  // 根据订单状态渲染底部按钮
  const renderBottomButtons = () => {
    console.log('=== renderBottomButtons 被调用 ===');
    console.log('当前 order:', order);
    console.log('订单状态:', order?.status);
    
    if (!order) return null;

    // 待支付 (0): 显示取消和立即支付
    if (order.status === 0) {
      return (
        <>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => {
              console.log('取消订单按钮被点击！');
              handleCancel();
            }}
            disabled={paying || cancelling}
          >
            <Text style={styles.cancelButtonText}>{cancelling ? '取消中...' : '取消订单'}</Text>
          </TouchableOpacity>
          <GradientButton
            title={paying ? '支付中...' : '立即支付'}
            onPress={() => {
              console.log('立即支付按钮被点击！');
              handlePay();
            }}
            disabled={paying || cancelling}
            style={styles.primaryButton}
          />
        </>
      );
    }

    // 已支付 (1): 显示联系场馆和取消订单
    if (order.status === 1) {
      return (
        <>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleContactVenue}
          >
            <Text style={styles.secondaryButtonText}>联系场馆</Text>
          </TouchableOpacity>
          <GradientButton
            title={cancelling ? '取消中...' : '取消订单'}
            onPress={handleCancelOrder}
            disabled={paying || cancelling}
            style={styles.primaryButton}
          />
        </>
      );
    }

    // 已取消 (2)/已退款 (3)/已完成 (4): 显示删除按钮
    if (order.status === 2 || order.status === 3 || order.status === 4) {
      return (
        <GradientButton
          title="删除订单"
          onPress={() => {
            Alert.alert('提示', '订单已删除');
            router.replace('/bookings');
          }}
          style={styles.primaryButton}
        />
      );
    }

    return null;
  };

  if (loading) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
      </Screen>
    );
  }

  if (!order) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>订单不存在</Text>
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
          {/* 订单状态卡片 */}
          {statusInfo && (
            <GlassCard style={styles.statusCard}>
              <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {statusInfo.label}
              </Text>
              {statusInfo.subtext && (
                <Text style={styles.statusSubtext}>{statusInfo.subtext}</Text>
              )}
            </GlassCard>
          )}

          {/* 场馆信息卡片 */}
          <GlassCard style={styles.venueCard}>
            <Text style={styles.venueName}>{order.courtName}</Text>
            <View style={styles.infoRow}>
              <FontAwesome5 name="table-tennis" size={14} color={theme.primary} />
              <Text style={styles.infoText}>{order.courtNumber}</Text>
            </View>
            <View style={styles.infoRow}>
              <FontAwesome6 name="location-dot" size={14} color={theme.textMuted} />
              <Text style={styles.addressText}>{order.courtAddress || '查看地图获取详细地址'}</Text>
            </View>
            <View style={styles.infoRow}>
              <FontAwesome6 name="phone" size={14} color={theme.primary} />
              <Text style={styles.phoneText}>400-xxx-xxxx（点击拨打）</Text>
            </View>
          </GlassCard>

          {/* 订单基础信息 */}
          <GlassCard style={styles.orderInfoCard}>
            <View style={styles.orderInfoRow}>
              <Text style={styles.orderInfoLabel}>订单编号</Text>
              <Text style={styles.orderInfoValue}>{order.orderNo}</Text>
            </View>
            <View style={styles.orderInfoRow}>
              <Text style={styles.orderInfoLabel}>下单时间</Text>
              <Text style={styles.orderInfoValue}>{order.orderTime}</Text>
            </View>
            {order.payTime && (
              <View style={styles.orderInfoRow}>
                <Text style={styles.orderInfoLabel}>支付时间</Text>
                <Text style={styles.orderInfoValue}>{order.payTime}</Text>
              </View>
            )}
          </GlassCard>

          {/* 预约信息卡片 */}
          <GlassCard style={styles.bookingCard}>
            <Text style={styles.cardTitle}>预约信息</Text>
            
            <View style={styles.detailRow}>
              <View style={styles.detailLeft}>
                <FontAwesome6 name="calendar" size={14} color={theme.textMuted} />
                <Text style={styles.detailLabel}>预约日期</Text>
              </View>
              <Text style={styles.detailValue}>{order.bookingDate}</Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailLeft}>
                <FontAwesome6 name="clock" size={14} color={theme.textMuted} />
                <Text style={styles.detailLabel}>预约时间段</Text>
              </View>
              <Text style={styles.detailValue}>
                {order.startTime} - {order.endTime}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailLeft}>
                <FontAwesome6 name="hourglass-half" size={14} color={theme.textMuted} />
                <Text style={styles.detailLabel}>时长</Text>
              </View>
              <Text style={styles.detailValue}>
                {calculateDuration(order.startTime, order.endTime)}小时
              </Text>
            </View>
          </GlassCard>

          {/* 价格明细卡片 */}
          <GlassCard style={styles.priceCard}>
            <Text style={styles.cardTitle}>价格明细</Text>
            
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>场地费</Text>
              <Text style={styles.priceValue}>¥{order.totalPrice.toFixed(2)}</Text>
            </View>

            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={[styles.priceLabel, styles.totalLabel]}>实付金额</Text>
              <Text style={[styles.priceValue, styles.totalValue]}>
                ¥{actualAmount.toFixed(2)}
              </Text>
            </View>
          </GlassCard>

          {/* 支付信息（只读） */}
          {order.status === 0 && (
            <GlassCard style={styles.paymentInfoCard}>
              <Text style={styles.cardTitle}>支付方式</Text>
              <View style={styles.paymentMethodRow}>
                <FontAwesome5 
                  name={order.paymentMethod === 'wechat' ? 'weixin' : 'alipay'} 
                  size={20} 
                  color={order.paymentMethod === 'wechat' ? '#07C160' : '#1677FF'} 
                />
                <Text style={styles.paymentMethodText}>
                  {PAYMENT_METHODS[order.paymentMethod || 'alipay']}
                </Text>
              </View>
            </GlassCard>
          )}

          {/* 温馨提示 */}
          <GlassCard style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>温馨提示</Text>
            <View style={styles.tipsItem}>
              <View style={styles.tipsDot} />
              <Text style={styles.tipsText}>请提前 10 分钟到场签到</Text>
            </View>
            <View style={styles.tipsItem}>
              <View style={styles.tipsDot} />
              <Text style={styles.tipsText}>取消需提前 2 小时申请</Text>
            </View>
            <View style={styles.tipsItem}>
              <View style={styles.tipsDot} />
              <Text style={styles.tipsText}>如有问题请联系场馆客服</Text>
            </View>
          </GlassCard>
        </ScrollView>

        {/* 底部操作栏 */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.amountSection}>
            <Text style={styles.amountLabel}>实付金额</Text>
            <Text style={styles.amountValue}>¥{actualAmount.toFixed(2)}</Text>
          </View>
          
          <View style={styles.buttonGroup}>
            {renderBottomButtons()}
          </View>
        </View>
      </DecorativeBackground>
    </Screen>
  );
}

// 辅助函数：计算时长（小时）
function calculateDuration(startTime: string, endTime: string): number {
  const start = new Date(`2000-01-01 ${startTime}`);
  const end = new Date(`2000-01-01 ${endTime}`);
  const diffMs = end.getTime() - start.getTime();
  return diffMs / (1000 * 60 * 60);
}
