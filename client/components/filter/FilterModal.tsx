import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  Platform,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';
import { createStyles } from './styles';
import { CITY_DATA, CityItem, searchCities } from '@/data/cities';

// 等级配置
const LEVELS = [
  { value: 1, label: '不限' },
  { value: 2, label: '2级' },
  { value: 3, label: '3级' },
  { value: 4, label: '4级' },
  { value: 5, label: '5级' },
  { value: 6, label: '6级' },
  { value: 7, label: '7级' },
  { value: 8, label: '8级' },
  { value: 9, label: '9级' },
];

export interface FilterValues {
  cityCode?: string;
  cityName?: string;
  startDate?: string;
  minLevel?: number;
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (values: FilterValues) => void;
  initialValues?: FilterValues;
  userCityCode?: string;
}

export default function FilterModal({
  visible,
  onClose,
  onConfirm,
  initialValues,
  userCityCode,
}: FilterModalProps) {
  const { theme, isDark } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [windowWidth] = useState(Dimensions.get('window').width);
  
  // 预计算日期值
  const { todayDateStr, tomorrowDateStr, dayAfterDateStr } = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const tomorrow = new Date(now.getTime() + 86400000).toISOString().split('T')[0];
    const dayAfter = new Date(now.getTime() + 86400000 * 2).toISOString().split('T')[0];
    return { todayDateStr: today, tomorrowDateStr: tomorrow, dayAfterDateStr: dayAfter };
  }, []);
  
  // 筛选状态
  const [cityCode, setCityCode] = useState<string | undefined>(initialValues?.cityCode || userCityCode);
  const [cityName, setCityName] = useState<string | undefined>(() => {
    if (initialValues?.cityName) return initialValues.cityName;
    if (initialValues?.cityCode || userCityCode) {
      const city = CITY_DATA.find(c => c.code === (initialValues?.cityCode || userCityCode));
      return city?.fullName;
    }
    return undefined;
  });
  const [startDate, setStartDate] = useState<string | undefined>(initialValues?.startDate);
  const [minLevel, setMinLevel] = useState<number>(initialValues?.minLevel || 1);
  
  // 城市搜索
  const [citySearchText, setCitySearchText] = useState('');
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  
  // 搜索城市 - 使用 useMemo 替代 useEffect
  const filteredCities = useMemo(() => {
    if (citySearchText.trim()) {
      const results = searchCities(citySearchText);
      return results.slice(0, 50); // 限制结果数量
    } else {
      return CITY_DATA.slice(0, 50);
    }
  }, [citySearchText]);

  // 重置筛选条件
  const handleReset = () => {
    setCityCode(userCityCode);
    const city = userCityCode ? CITY_DATA.find(c => c.code === userCityCode) : undefined;
    setCityName(city?.fullName);
    setCitySearchText('');
    setStartDate(undefined);
    setMinLevel(1);
  };

  // 确认筛选
  const handleConfirm = () => {
    onConfirm({
      cityCode,
      cityName,
      startDate,
      minLevel,
    });
    onClose();
  };

  // 选择城市
  const handleSelectCity = (city: CityItem) => {
    setCityCode(city.code);
    setCityName(city.fullName);
    setCitySearchText('');
    setShowCityDropdown(false);
  };

  // 格式化日期显示
  const formatDisplayDate = (dateStr: string) => {
    const today = new Date();
    const selected = new Date(dateStr);
    const diffDays = Math.floor((selected.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return '今天';
    if (diffDays === 1) return '明天';
    if (diffDays === 2) return '后天';
    return dateStr;
  };

  // 生成可选日期（今天起30天）
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      dates.push({
        value: dateStr,
        label: i === 0 ? '今天' : i === 1 ? '明天' : i === 2 ? '后天' : dateStr,
      });
    }
    return dates;
  };

  // 等级显示文本
  const getLevelDisplayText = () => {
    if (minLevel === 1) return '不限';
    return `最低${minLevel}级`;
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={{ flex: 1 }} 
          activeOpacity={1} 
          onPress={onClose}
        />
        <BlurView
          intensity={95}
          tint={isDark ? 'dark' : 'light'}
          style={styles.container}
        >
          {/* 头部 */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>筛选条件</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <FontAwesome6 name="xmark" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* 内容 */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* 城市选择 */}
            <View style={[styles.filterItem, { zIndex: 9998, elevation: 9, marginBottom: showCityDropdown ? Spacing.sm : Spacing.xl }]}>
              <Text style={styles.filterLabel}>城市</Text>
              <View style={{ position: 'relative', zIndex: 1 }}>
                <View style={styles.cityInputWrapper}>
                  <FontAwesome6 
                    name="location-dot" 
                    size={16} 
                    color={theme.textMuted} 
                    style={{ marginRight: Spacing.sm }}
                  />
                  <TextInput
                    style={styles.cityInput}
                    placeholder="搜索城市..."
                    placeholderTextColor={theme.textMuted}
                    value={citySearchText}
                    onChangeText={(text) => {
                      setCitySearchText(text);
                      setShowCityDropdown(true);
                    }}
                    onFocus={() => setShowCityDropdown(true)}
                  />
                  {cityName && !citySearchText && (
                    <View style={styles.selectedCity}>
                      <Text style={styles.selectedCityText} numberOfLines={1}>
                        {cityName}
                      </Text>
                    </View>
                  )}
                </View>
                
                {/* 城市下拉列表 */}
                {showCityDropdown && filteredCities.length > 0 && (
                  <View style={styles.cityDropdown}>
                    <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
                      {filteredCities.map((city) => (
                        <TouchableOpacity
                          key={city.code}
                          style={[
                            styles.cityItem,
                            cityCode === city.code && styles.cityItemSelected,
                          ]}
                          onPress={() => handleSelectCity(city)}
                        >
                          <Text
                            style={[
                              styles.cityItemText,
                              cityCode === city.code && styles.cityItemTextSelected,
                            ]}
                          >
                            {city.fullName}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            </View>

            {/* 日期选择 */}
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>日期</Text>
              <View style={styles.levelContainer}>
                {getAvailableDates().slice(0, 5).map((date) => (
                  <TouchableOpacity
                    key={date.value}
                    style={[
                      styles.levelButton,
                      startDate === date.value && { width: 'auto', paddingHorizontal: Spacing.lg },
                      startDate === date.value && styles.levelButtonActive,
                    ]}
                    onPress={() => setStartDate(date.value)}
                  >
                    <Text
                      style={[
                        styles.levelButtonText,
                        startDate === date.value && styles.levelButtonTextActive,
                      ]}
                    >
                      {date.label}
                    </Text>
                  </TouchableOpacity>
                ))}
                {/* 更多日期选择 */}
                <TouchableOpacity
                  style={[
                    styles.levelButton,
                    { width: 'auto', paddingHorizontal: Spacing.lg },
                    startDate && !['今天', '明天', '后天', 
                      todayDateStr,
                      tomorrowDateStr,
                      dayAfterDateStr
                    ].includes(startDate) && styles.levelButtonActive,
                  ]}
                  onPress={() => {
                    // 显示日期选择器或更多日期选项
                  }}
                >
                  <Text
                    style={[
                      styles.levelButtonText,
                      startDate && !['今天', '明天', '后天'].includes(formatDisplayDate(startDate)) && styles.levelButtonTextActive,
                    ]}
                  >
                    {startDate && !['今天', '明天', '后天'].includes(formatDisplayDate(startDate))
                      ? formatDisplayDate(startDate)
                      : '更多'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 最低等级选择 */}
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>最低等级</Text>
              <View style={styles.levelContainer}>
                {LEVELS.map((level) => (
                  <TouchableOpacity
                    key={level.value}
                    style={[
                      styles.levelButton,
                      minLevel === level.value && styles.levelButtonActive,
                    ]}
                    onPress={() => setMinLevel(level.value)}
                  >
                    <Text
                      style={[
                        styles.levelButtonText,
                        minLevel === level.value && styles.levelButtonTextActive,
                      ]}
                    >
                      {level.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* 底部按钮 */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>重置</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
              <Text style={styles.confirmButtonText}>确定</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}
