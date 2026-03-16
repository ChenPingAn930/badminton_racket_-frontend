import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { createStyles } from './styles';
import { changePassword, logout as logoutApi } from '@/services/api';

const SETTING_SECTIONS = [
  {
    section: '账号安全',
    items: [
      { icon: 'lock', iconBg: 'rgba(255, 107, 53, 0.15)', label: '修改密码', action: 'password' },
    ],
  },
  {
    section: '其他',
    items: [
      { icon: 'circle-info', iconBg: 'rgba(59, 130, 246, 0.15)', label: '关于我们', action: 'about' },
      { icon: 'file-contract', iconBg: 'rgba(107, 114, 128, 0.15)', label: '用户协议', action: 'agreement' },
      { icon: 'shield-halved', iconBg: 'rgba(16, 185, 129, 0.15)', label: '隐私政策', action: 'privacy' },
    ],
  },
];

export default function SettingsScreen() {
  const { theme, isDark } = useTheme();
  const { logout } = useAuth();
  const router = useSafeRouter();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSettingPress = useCallback((action: string) => {
    switch (action) {
      case 'password':
        setPasswordModalVisible(true);
        break;
      case 'about':
        Alert.alert('关于我们', '羽毛球找搭子 v1.0.0\n\n连接球友、场馆、活动的一站式平台');
        break;
      case 'agreement':
        Alert.alert('用户协议', '此处应显示用户协议内容');
        break;
      case 'privacy':
        Alert.alert('隐私政策', '此处应显示隐私政策内容');
        break;
    }
  }, []);

  const handleChangePassword = useCallback(async () => {
    if (!oldPassword.trim()) {
      Alert.alert('提示', '请输入旧密码');
      return;
    }
    if (!newPassword.trim()) {
      Alert.alert('提示', '请输入新密码');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('提示', '两次输入的密码不一致');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('提示', '密码长度不能少于6位');
      return;
    }

    setLoading(true);
    try {
      const response = await changePassword(oldPassword, newPassword);
      if (response.code === 200) {
        Alert.alert('成功', '密码修改成功，请重新登录');
        setPasswordModalVisible(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        // 退出登录
        await logout();
        router.replace('/login');
      } else {
        Alert.alert('错误', response.message || '修改失败');
      }
    } catch (error) {
      console.error('Change password error:', error);
      Alert.alert('错误', '网络错误，请重试');
    } finally {
      setLoading(false);
    }
  }, [oldPassword, newPassword, confirmPassword, logout, router]);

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

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <DecorativeBackground>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 设置分组 */}
          {SETTING_SECTIONS.map((section) => (
            <View key={section.section} style={styles.settingSection}>
              <Text style={styles.sectionTitle}>{section.section}</Text>
              <View style={styles.settingCard}>
                {section.items.map((item, index) => (
                  <TouchableOpacity
                    key={item.label}
                    style={[styles.settingItem, index === section.items.length - 1 && styles.settingItemLast]}
                    onPress={() => handleSettingPress(item.action)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.settingIcon, { backgroundColor: item.iconBg }]}>
                      <FontAwesome6 name={item.icon} size={16} color={theme.primary} />
                    </View>
                    <Text style={styles.settingText}>{item.label}</Text>
                    <FontAwesome6 name="chevron-right" size={14} color={theme.textMuted} style={styles.settingArrow} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* 版本信息 */}
          <View style={styles.versionSection}>
            <Text style={styles.versionText}>版本 1.0.0</Text>
          </View>

          {/* 退出登录 */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>退出登录</Text>
          </TouchableOpacity>
        </ScrollView>
      </DecorativeBackground>

      {/* 修改密码弹窗 */}
      <Modal
        visible={passwordModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>修改密码</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="请输入旧密码"
              placeholderTextColor={theme.textMuted}
              secureTextEntry
              value={oldPassword}
              onChangeText={setOldPassword}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="请输入新密码"
              placeholderTextColor={theme.textMuted}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="请确认新密码"
              placeholderTextColor={theme.textMuted}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setPasswordModalVisible(false);
                  setOldPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextCancel]}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleChangePassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>确定</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
