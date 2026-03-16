import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRootNavigationState, useSegments } from 'expo-router';
import { useSafeRouter } from '@/hooks/useSafeRouter';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { GradientButton } from '@/components/GlassButton';
import { createStyles } from './styles';

type Mode = 'login' | 'register';

export default function LoginScreen() {
  const { theme, isDark } = useTheme();
  const { login, register, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useSafeRouter();
  const rootState = useRootNavigationState();
  const segments = useSegments();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [mode, setMode] = useState<Mode>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // 首帧导航：已登录则跳转首页
  useEffect(() => {
    if (!rootState?.key || authLoading) return;

    const inLoginRoute = segments.includes('login');

    if (isAuthenticated && inLoginRoute) {
      router.replace('/');
    }
  }, [rootState?.key, isAuthenticated, authLoading, segments, router]);

  const handleSubmit = useCallback(async () => {
    if (!phone.trim()) {
      alert('请输入手机号');
      return;
    }
    if (!password.trim()) {
      alert('请输入密码');
      return;
    }

    setLoading(true);
    try {
      const result = mode === 'login'
        ? await login(phone.trim(), password.trim())
        : await register(phone.trim(), password.trim());

      if (result.success) {
        router.replace('/');
      } else {
        alert(result.message);
      }
    } finally {
      setLoading(false);
    }
  }, [phone, password, mode, login, register, router]);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
  }, []);

  if (authLoading) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <DecorativeBackground>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo 区域 */}
            <View style={styles.logoSection}>
              <GlassCard style={styles.logoCard}>
                <Text style={styles.logoText}>🏸</Text>
              </GlassCard>
              <Text style={styles.appName}>找搭子</Text>
              <Text style={styles.appSlogan}>羽毛球爱好者的约球平台</Text>
            </View>

            {/* 表单区域 */}
            <View style={styles.formSection}>
              <GlassCard>
                <Text style={styles.formTitle}>
                  {mode === 'login' ? '欢迎回来' : '创建账号'}
                </Text>
                <Text style={styles.formSubtitle}>
                  {mode === 'login' ? '登录您的账号继续' : '注册新账号开始约球'}
                </Text>

                {/* 手机号输入 */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>手机号</Text>
                  <View style={styles.inputWrapper}>
                    <FontAwesome6
                      name="phone"
                      size={16}
                      color={theme.textMuted}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="请输入手机号"
                      placeholderTextColor={theme.textMuted}
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                      maxLength={11}
                    />
                  </View>
                </View>

                {/* 密码输入 */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>密码</Text>
                  <View style={styles.inputWrapper}>
                    <FontAwesome6
                      name="lock"
                      size={16}
                      color={theme.textMuted}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="请输入密码"
                      placeholderTextColor={theme.textMuted}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                    />
                  </View>
                </View>

                {/* 提交按钮 */}
                <GradientButton
                  title={loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
                  onPress={handleSubmit}
                  disabled={loading}
                  style={styles.submitButton}
                />

                {/* 切换登录/注册 */}
                <TouchableOpacity style={styles.switchLink} onPress={toggleMode}>
                  <Text style={styles.switchText}>
                    {mode === 'login' ? '还没有账号？' : '已有账号？'}
                    <Text style={styles.switchHighlight}>
                      {mode === 'login' ? '立即注册' : '立即登录'}
                    </Text>
                  </Text>
                </TouchableOpacity>
              </GlassCard>
            </View>
          </ScrollView>

          {/* 底部协议 */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              登录即表示同意
              <Text style={styles.linkText}>《用户协议》</Text>
              和
              <Text style={styles.linkText}>《隐私政策》</Text>
            </Text>
          </View>
        </KeyboardAvoidingView>
      </DecorativeBackground>
    </Screen>
  );
}
