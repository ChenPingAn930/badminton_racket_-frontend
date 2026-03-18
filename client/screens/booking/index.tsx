import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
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
import { getBookingSchedule, getCourtsByVenue, createOrder } from '@/services/api';
import type { BookingSlot, Court } from '@/types';

// 生成未来7天的日期
const generateDates = () => {
  const dates = [];
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push({
      date: date.toISOString().split('T')[0],
      weekday: i === 0 ? '今天' : i === 1 ? '明天' : `周${weekdays[date.getDay()]}`,
      day: date.getDate(),
    });
  }
  return dates;
};

// 时间段
const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00',
];

export default function BookingScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useSafeSearchParams<{ id: number }>();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [dates] = useState(generateDates);
  const [selectedDate, setSelectedDate] = useState(dates[0].date);
  const [courts, setCourts] = useState<any[]>([]);
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const venueId = params.id;

  const fetchData = useCallback(async () => {
    if (!venueId) return;
    setLoading(true);
    try {
      // 获取场地列表和可用性数据
      const response = await getBookingSchedule(venueId, selectedDate);
      if (response.code === 200 && response.data) {
        const data = response.data;
        // 从响应中提取场地和时间段数据
        if (data.courts && Array.isArray(data.courts)) {
          setCourts(data.courts);
          // 提取所有时间段（简化处理，取第一个场地的时间段）
          if (data.courts.length > 0 && data.courts[0].timeSlots) {
            setTimeSlots(data.courts[0].timeSlots);
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [venueId, selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 按时间段分组，每个时间段显示所有场地的状态
  const slotsByTime = useMemo(() => {
    if (courts.length === 0) return [];
    
    // 获取所有时间段（以第一个场地的时间段为准）
    const allTimeSlots = courts[0]?.timeSlots || [];
    
    // 为每个时间段构建所有场地的数据
    return allTimeSlots.map((timeSlot: any) => {
      const courtSlots = courts.map((court) => {
        const slot = court.timeSlots?.find(
          (s: any) => s.startTime === timeSlot.startTime
        );
        return {
          courtId: court.id,
          courtName: court.courtNumber,
          timeSlot: slot?.startTime || timeSlot.startTime,
          endTime: slot?.endTime || timeSlot.endTime,
          status: slot?.status ?? 0,
          price: 50,
        };
      });
      return {
        time: `${timeSlot.startTime}-${timeSlot.endTime}`,
        courtSlots,
      };
    });
  }, [courts]);

  const handleSlotPress = useCallback((slot: any) => {
    // status === 1 表示他人预约，不可点击
    if (slot.status === 1) return;

    // status === 2 表示自己预约，可以取消
    setSelectedSlots((prev) => {
      const exists = prev.find((s) => s.courtId === slot.courtId && s.timeSlot === slot.timeSlot);
      if (exists) {
        return prev.filter((s) => !(s.courtId === slot.courtId && s.timeSlot === slot.timeSlot));
      }
      return [...prev, slot];
    });
  }, []);

  const handleSubmit = useCallback(async () => {
    if (selectedSlots.length === 0) {
      Alert.alert('提示', '请选择时间段');
      return;
    }

    setSubmitting(true);
    try {
      // 创建订单（使用第一个和最后一个选择的时间段）
      const firstSlot = selectedSlots[0];
      const lastSlot = selectedSlots[selectedSlots.length - 1];
      
      console.log('创建订单参数:', {
        courtId: venueId,
        courtCourtId: firstSlot.courtId,
        bookingDate: selectedDate,
        startTime: firstSlot.timeSlot,
        endTime: lastSlot.endTime,
        selectedSlotsCount: selectedSlots.length,
        firstSlot,
        lastSlot
      });
      
      const response = await createOrder({
        courtId: venueId!,
        courtCourtId: firstSlot.courtId,
        bookingDate: selectedDate,
        startTime: firstSlot.timeSlot,
        endTime: lastSlot.endTime || TIME_SLOTS[TIME_SLOTS.indexOf(firstSlot.timeSlot) + 1] || '22:00',
      });

      if (response.code === 200 && response.data) {
        // 创建订单成功，跳转到订单确认页面
        router.push('/booking-order', { orderNo: response.data.orderNo });
      } else {
        Alert.alert('提示', response.message || '预约失败');
      }
    } catch (error) {
      console.error('Failed to create order:', error);
      Alert.alert('错误', '网络错误');
    } finally {
      setSubmitting(false);
    }
  }, [selectedSlots, selectedDate, venueId, router]);

  const totalPrice = useMemo(() => {
    return selectedSlots.reduce((sum, slot) => sum + (slot.price || 50), 0);
  }, [selectedSlots]);

  if (loading) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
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
          {/* 日期选择 */}
          <View style={styles.dateSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
              {dates.map((item) => (
                <TouchableOpacity
                  key={item.date}
                  style={[
                    styles.dateItem,
                    selectedDate === item.date ? styles.dateItemActive : styles.dateItemInactive,
                  ]}
                  onPress={() => setSelectedDate(item.date)}
                >
                  <Text
                    style={[
                      styles.dateWeekday,
                      selectedDate === item.date ? styles.dateWeekdayActive : styles.dateWeekdayInactive,
                    ]}
                  >
                    {item.weekday}
                  </Text>
                  <Text
                    style={[
                      styles.dateDay,
                      selectedDate === item.date ? styles.dateDayActive : styles.dateDayInactive,
                    ]}
                  >
                    {item.day}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* 时间表 */}
          <View style={styles.scheduleSection}>
            <Text style={styles.sectionTitle}>选择时间段</Text>

            <GlassCard style={{ padding: Spacing.md }}>
              {/* 表头 - 显示场地（横向滚动） */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.scheduleHeader}>
                  <View style={styles.timeLabel}>
                    <Text style={styles.timeHeaderText}>时间</Text>
                  </View>
                  {courts.map((court) => (
                    <View key={court.id} style={styles.courtHeader}>
                      <Text style={styles.courtHeaderText}>{court.courtNumber}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            
              {/* 时间格子 - 每行是一个时间段，显示所有场地 */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  {slotsByTime.map((timeGroup) => (
                    <View key={timeGroup.time} style={styles.scheduleRow}>
                      <View style={styles.timeLabel}>
                        <Text style={styles.timeLabelText}>{timeGroup.time}</Text>
                      </View>
                      <View style={styles.slotContainer}>
                        {timeGroup.courtSlots.map((slot) => {
                          const isSelected = selectedSlots.some(
                            (s) => s.courtId === slot.courtId && s.timeSlot === slot.timeSlot
                          );
                          const isOccupiedByOther = slot.status === 1; // 他人预约
                          const isBookedBySelf = slot.status === 2; // 自己预约
                                          
                          return (
                            <TouchableOpacity
                              key={`${slot.courtId}-${slot.timeSlot}`}
                              style={[
                                styles.slot,
                                isOccupiedByOther
                                  ? styles.slotOccupiedByOther
                                  : isBookedBySelf
                                  ? styles.slotBookedBySelf
                                  : isSelected
                                  ? styles.slotSelected
                                  : styles.slotAvailable,
                              ]}
                              onPress={() => handleSlotPress(slot)}
                              disabled={isOccupiedByOther}
                            >
                              <Text
                                style={[
                                  styles.slotText,
                                  isOccupiedByOther
                                    ? styles.slotTextOccupiedByOther
                                    : isBookedBySelf
                                    ? styles.slotTextBookedBySelf
                                    : isSelected
                                    ? styles.slotTextSelected
                                    : styles.slotTextAvailable,
                                ]}
                              >
                                {isOccupiedByOther ? '已约' : isBookedBySelf ? '已约' : isSelected ? '✓' : '¥' + slot.price}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>

              {/* 图例 */}
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: theme.primary }]} />
                  <Text style={styles.legendText}>可预约</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: theme.primary, opacity: 0.3 }]} />
                  <Text style={styles.legendText}>已选择</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: theme.error, opacity: 0.3 }]} />
                  <Text style={styles.legendText}>他人已约</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#4CC976', opacity: 0.3 }]} />
                  <Text style={styles.legendText}>我已预约</Text>
                </View>
              </View>
            </GlassCard>
          </View>
        </ScrollView>

        {/* 底部 */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.selectedInfo}>
            <Text style={styles.selectedText}>
              已选择 {selectedSlots.length} 个时间段 · 合计 ¥{totalPrice}
            </Text>
          </View>
          <GradientButton
            title={submitting ? '提交中...' : '确认预约'}
            onPress={handleSubmit}
            disabled={submitting || selectedSlots.length === 0}
          />
        </View>
      </DecorativeBackground>
    </Screen>
  );
}

import { Spacing } from '@/constants/theme';
