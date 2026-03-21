import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Image,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { FontAwesome6 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { CITY_DATA, CityItem, searchCities } from '@/data/cities';
import { updateUserProfile, uploadFile } from '@/services/api';
import type { User } from '@/types';

// 等级选项
const LEVEL_OPTIONS = [
  { value: 1, label: '1级（入门）' },
  { value: 2, label: '2级（初级）' },
  { value: 3, label: '3级' },
  { value: 4, label: '4级（中级）' },
  { value: 5, label: '5级' },
  { value: 6, label: '6级（中高级）' },
  { value: 7, label: '7级' },
  { value: 8, label: '8级（高级）' },
  { value: 9, label: '9级（专业）' },
];

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  user: User;
  onSuccess: () => void;
}

export default function EditProfileModal({
  visible,
  onClose,
  user,
  onSuccess,
}: EditProfileModalProps) {
  const { theme, isDark } = useTheme();
  
  // 表单状态
  const [nickname, setNickname] = useState(user.nickname || '');
  const [badmintonLevel, setBadmintonLevel] = useState(user.badmintonLevel || 1);
  const [cityCode, setCityCode] = useState<string | undefined>();
  const [cityName, setCityName] = useState<string>(user.city && user.district ? `${user.city}${user.district}` : '');
  const [avatarUri, setAvatarUri] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  
  // 城市搜索
  const [citySearchText, setCitySearchText] = useState('');
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  
  // 搜索城市结果
  const filteredCities = useMemo(() => {
    if (citySearchText.trim()) {
      return searchCities(citySearchText).slice(0, 50);
    }
    return CITY_DATA.slice(0, 50);
  }, [citySearchText]);

  // 选择头像
  const handlePickAvatar = useCallback(async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('提示', '需要相册权限才能选择头像');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  }, []);

  // 上传头像到服务器
  const uploadAvatar = useCallback(async (uri: string): Promise<string | null> => {
    try {
      // 获取文件名和类型
      const fileName = `avatar_${Date.now()}.jpg`;
      const mimeType = 'image/jpeg';
      
      // 调用上传接口
      const response = await uploadFile({
        uri,
        fileName,
        mimeType,
      });
      
      if (response.code === 200 && response.data?.url) {
        return response.data.url;
      } else {
        console.error('头像上传失败:', response.message);
        return null;
      }
    } catch (error) {
      console.error('头像上传错误:', error);
      return null;
    }
  }, []);

  // 选择城市
  const handleSelectCity = useCallback((city: CityItem) => {
    setCityCode(city.code);
    setCityName(city.fullName);
    setCitySearchText('');
    setShowCityDropdown(false);
  }, []);

  // 保存
  const handleSave = useCallback(async () => {
    if (!nickname.trim()) {
      Alert.alert('提示', '请输入昵称');
      return;
    }

    setLoading(true);
    try {
      const updateData: {
        nickname?: string;
        badmintonLevel?: string;
        cityCode?: string;
        school?: string;
        avatarUrl?: string;
      } = {
        nickname: nickname.trim(),
        badmintonLevel: String(badmintonLevel),
      };

      // 如果选择了城市，设置城市编号
      if (cityCode) {
        updateData.cityCode = cityCode;
      }

      // 上传新头像
      if (avatarUri) {
        const uploadedUrl = await uploadAvatar(avatarUri);
        if (uploadedUrl) {
          updateData.avatarUrl = uploadedUrl;
        } else {
          Alert.alert('警告', '头像上传失败，但其他信息已保存');
        }
      }

      const response = await updateUserProfile(updateData);
      if (response.code === 200) {
        Alert.alert('成功', '个人信息已更新');
        onSuccess();
        onClose();
      } else {
        Alert.alert('错误', response.message || '保存失败');
      }
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setLoading(false);
    }
  }, [nickname, badmintonLevel, cityCode, avatarUri, uploadAvatar, onSuccess, onClose]);

  const styles = useMemo(() => createStyles(theme), [theme]);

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
            <Text style={styles.headerTitle}>编辑个人信息</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <FontAwesome6 name="xmark" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* 头像 */}
            <View style={styles.avatarSection}>
              <TouchableOpacity style={styles.avatarContainer} onPress={handlePickAvatar}>
                <Image
                  source={{ 
                    uri: avatarUri || user.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=160&h=160&fit=crop' 
                  }}
                  style={styles.avatar}
                />
                <View style={styles.avatarEditIcon}>
                  <FontAwesome6 name="camera" size={12} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarHint}>点击更换头像</Text>
            </View>

            {/* 昵称 */}
            <View style={styles.formItem}>
              <Text style={styles.formLabel}>昵称</Text>
              <TextInput
                style={styles.formInput}
                value={nickname}
                onChangeText={setNickname}
                placeholder="请输入昵称"
                placeholderTextColor={theme.textMuted}
                maxLength={20}
              />
            </View>

            {/* 羽毛球等级 */}
            <View style={styles.formItem}>
              <Text style={styles.formLabel}>羽毛球等级</Text>
              <View style={styles.levelOptions}>
                {LEVEL_OPTIONS.map((level) => (
                  <TouchableOpacity
                    key={level.value}
                    style={[
                      styles.levelOption,
                      badmintonLevel === level.value && styles.levelOptionActive,
                    ]}
                    onPress={() => setBadmintonLevel(level.value)}
                  >
                    <Text
                      style={[
                        styles.levelOptionText,
                        badmintonLevel === level.value && styles.levelOptionTextActive,
                      ]}
                    >
                      {level.value}级
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.levelHint}>
                当前选择：{LEVEL_OPTIONS.find(l => l.value === badmintonLevel)?.label}
              </Text>
            </View>

            {/* 所在城市 */}
            <View style={styles.formItem}>
              <Text style={styles.formLabel}>所在城市</Text>
              <View style={{ position: 'relative', zIndex: 10 }}>
                <TouchableOpacity
                  style={styles.citySelector}
                  onPress={() => setShowCityDropdown(true)}
                >
                  <FontAwesome6 
                    name="location-dot" 
                    size={16} 
                    color={theme.textMuted} 
                    style={{ marginRight: Spacing.sm }}
                  />
                  <Text style={[styles.cityText, !cityName && styles.cityPlaceholder]}>
                    {cityName || '请选择城市'}
                  </Text>
                  <FontAwesome6 name="chevron-down" size={14} color={theme.textMuted} />
                </TouchableOpacity>

                {/* 城市下拉 */}
                {showCityDropdown && (
                  <View style={styles.cityDropdown}>
                    <TextInput
                      style={styles.citySearchInput}
                      placeholder="搜索城市..."
                      placeholderTextColor={theme.textMuted}
                      value={citySearchText}
                      onChangeText={setCitySearchText}
                      autoFocus
                    />
                    <ScrollView nestedScrollEnabled style={styles.cityList} keyboardShouldPersistTaps="handled">
                      {filteredCities.map((city) => (
                        <TouchableOpacity
                          key={city.code}
                          style={[
                            styles.cityItem,
                            cityCode === city.code && styles.cityItemActive,
                          ]}
                          onPress={() => handleSelectCity(city)}
                        >
                          <Text
                            style={[
                              styles.cityItemText,
                              cityCode === city.code && styles.cityItemTextActive,
                            ]}
                          >
                            {city.fullName}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                    <TouchableOpacity 
                      style={styles.closeDropdown}
                      onPress={() => setShowCityDropdown(false)}
                    >
                      <Text style={styles.closeDropdownText}>关闭</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          {/* 底部按钮 */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.saveButton} 
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>保存</Text>
              )}
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end' as const,
  },
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderTopLeftRadius: BorderRadius['3xl'],
    borderTopRightRadius: BorderRadius['3xl'],
    maxHeight: '85%' as const,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: theme.textPrimary,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  avatarSection: {
    alignItems: 'center' as const,
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    position: 'relative' as const,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.backgroundTertiary,
  },
  avatarEditIcon: {
    position: 'absolute' as const,
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarHint: {
    fontSize: 13,
    color: theme.textMuted,
    marginTop: Spacing.sm,
  },
  formItem: {
    marginBottom: Spacing.xl,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: theme.textSecondary,
    marginBottom: Spacing.sm,
  },
  formInput: {
    backgroundColor: theme.backgroundTertiary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    fontSize: 15,
    color: theme.textPrimary,
    borderWidth: 1,
    borderColor: theme.border,
  },
  levelOptions: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: Spacing.sm,
  },
  levelOption: {
    width: 50,
    height: 40,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.backgroundTertiary,
  },
  levelOptionActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  levelOptionText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: theme.textSecondary,
  },
  levelOptionTextActive: {
    color: '#FFFFFF',
  },
  levelHint: {
    fontSize: 12,
    color: theme.textMuted,
    marginTop: Spacing.sm,
  },
  citySelector: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: theme.backgroundTertiary,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cityText: {
    flex: 1,
    fontSize: 15,
    color: theme.textPrimary,
  },
  cityPlaceholder: {
    color: theme.textMuted,
  },
  cityDropdown: {
    position: 'absolute' as const,
    top: '100%' as const,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: theme.border,
    maxHeight: 300,
    marginTop: Spacing.xs,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  citySearchInput: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    fontSize: 15,
    color: theme.textPrimary,
  },
  cityList: {
    maxHeight: 200,
  },
  cityItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.borderLight,
  },
  cityItemActive: {
    backgroundColor: `${theme.primary}10`,
  },
  cityItemText: {
    fontSize: 14,
    color: theme.textPrimary,
  },
  cityItemTextActive: {
    color: theme.primary,
    fontWeight: '500' as const,
  },
  closeDropdown: {
    paddingVertical: Spacing.md,
    alignItems: 'center' as const,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  closeDropdownText: {
    fontSize: 14,
    color: theme.primary,
    fontWeight: '500' as const,
  },
  footer: {
    flexDirection: 'row' as const,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: theme.textSecondary,
  },
  saveButton: {
    flex: 2,
    paddingVertical: Spacing.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: BorderRadius.xl,
    backgroundColor: theme.primary,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
