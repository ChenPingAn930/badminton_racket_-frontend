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
  const [courts, setCourts] = useState<Court[]>([]);
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<BookingSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const venueId = params.id;

  const fetchData = useCallback(async () => {
    if (!venueId) return;
    setLoading(true);
    try {
      // 获取场地列表
      const courtsRes = await getCourtsByVenue(venueId);
      if (courtsRes.code === 200 && courtsRes.data) {
        setCourts(courtsRes.data);
      }

      // 获取预约时间表
      const scheduleRes = await getBookingSchedule(venueId, selectedDate);
      if (scheduleRes.code === 200 && scheduleRes.data) {
        setSlots(scheduleRes.data);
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

  // 按场地分组时间段
  const slotsByCourt = useMemo(() => {
    const grouped: Record<number, BookingSlot[]> = {};
    courts.forEach((court) => {
      grouped[court.id] = TIME_SLOTS.map((time) => {
        const slot = slots.find((s) => s.courtId === court.id && s.timeSlot === time);
        return slot || {
          courtId: court.id,
          courtName: court.courtName,
          timeSlot: time,
          status: 0,
          price: 50,
        };
      });
    });
    return grouped;
  }, [courts, slots]);

  const handleSlotPress = useCallback((slot: BookingSlot) => {
    if (slot.status === 2) return; // 已被占用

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
      // 创建订单（简化：取第一个选择的时间段）
      const firstSlot = selectedSlots[0];
      const response = await createOrder({
        courtId: firstSlot.courtId,
        bookingDate: selectedDate,
        startTime: firstSlot.timeSlot,
        endTime: TIME_SLOTS[TIME_SLOTS.indexOf(firstSlot.timeSlot) + 1] || '22:00',
      });

      if (response.code === 200) {
        Alert.alert('成功', '预约成功', [
          { text: '确定', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('提示', response.message || '预约失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误');
    } finally {
      setSubmitting(false);
    }
  }, [selectedSlots, selectedDate, router]);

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
              {/* 表头 */}
              <View style={styles.scheduleHeader}>
                <View style={styles.courtHeader}>
                  <Text style={styles.courtHeaderText}>场地</Text>
                </View>
                {TIME_SLOTS.slice(0, 6).map((time) => (
                  <View key={time} style={styles.timeHeader}>
                    <Text style={styles.timeHeaderText}>{time.slice(0, 2)}</Text>
                  </View>
                ))}
              </View>

              {/* 时间格子 */}
              {courts.map((court) => (
                <View key={court.id} style={styles.scheduleRow}>
                  <View style={styles.timeLabel}>
                    <Text style={styles.timeLabelText}>{court.courtName}</Text>
                  </View>
                  <View style={styles.slotContainer}>
                    {slotsByCourt[court.id]?.slice(0, 6).map((slot) => {
                      const isSelected = selectedSlots.some(
                        (s) => s.courtId === slot.courtId && s.timeSlot === slot.timeSlot
                      );
                      const isOccupied = slot.status === 2;

                      return (
                        <TouchableOpacity
                          key={slot.timeSlot}
                          style={[
                            styles.slot,
                            isOccupied
                              ? styles.slotOccupied
                              : isSelected
                              ? styles.slotSelected
                              : styles.slotAvailable,
                          ]}
                          onPress={() => handleSlotPress(slot)}
                          disabled={isOccupied}
                        >
                          <Text
                            style={[
                              styles.slotText,
                              isOccupied
                                ? styles.slotTextOccupied
                                : isSelected
                                ? styles.slotTextSelected
                                : styles.slotTextAvailable,
                            ]}
                          >
                            {isOccupied ? '已占' : '¥' + slot.price}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}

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
                  <Text style={styles.legendText}>已占用</Text>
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
