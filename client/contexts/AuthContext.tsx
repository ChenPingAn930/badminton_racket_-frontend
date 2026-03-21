import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as apiLogin, register as apiRegister, getUserProfile, saveToken, clearToken } from '@/services/api';
import { getWebSocketService } from '@/services/websocket';
import type { User } from '@/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 初始化时检查登录状态
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        if (storedToken) {
          setToken(storedToken);
          const response = await getUserProfile();
          if (response.code === 200 && response.data) {
            setUser(response.data);
            // 通知 WebSocket 服务（只传递 token）
            const wsService = getWebSocketService();
            wsService.setAuthInfo(storedToken);
          } else {
            // Token 无效，清除
            await clearToken();
            setToken(null);
            setUser(null);
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        await clearToken();
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    try {
      const response = await apiLogin(phone, password);
      if (response.code === 200 && response.data) {
        await saveToken(response.data.token);
        setToken(response.data.token);
        // 获取完整用户信息
        const profileResponse = await getUserProfile();
        if (profileResponse.code === 200 && profileResponse.data) {
          setUser(profileResponse.data);
        } else {
          // 使用登录返回的基本信息
          setUser({
            userId: 0,
            phone,
            nickname: response.data.nickname || `用户${phone.slice(-4)}`,
            avatarUrl: response.data.avatarUrl,
            badmintonLevel: 1,
            city: null,
            district: null,
            school: null,
            totalMatches: 0,
            winCount: 0,
            winRate: 0,
            balance: 0,
            points: 0,
          });
        }
        // 通知 WebSocket 服务（只传递 token）
        const wsService = getWebSocketService();
        wsService.setAuthInfo(response.data.token);
        return { success: true, message: '登录成功' };
      }
      return { success: false, message: response.message || '登录失败' };
    } catch (error) {
      return { success: false, message: '网络错误，请重试' };
    }
  }, []);

  const register = useCallback(async (phone: string, password: string) => {
    try {
      const response = await apiRegister(phone, password);
      if (response.code === 200 && response.data) {
        await saveToken(response.data.token);
        setToken(response.data.token);
        setUser({
          userId: 0,
          phone,
          nickname: response.data.nickname || `用户${phone.slice(-4)}`,
          avatarUrl: response.data.avatarUrl,
          badmintonLevel: 1,
          city: null,
          district: null,
          school: null,
          totalMatches: 0,
          winCount: 0,
          winRate: 0,
          balance: 0,
          points: 0,
        });
        // 通知 WebSocket 服务（只传递 token）
        const wsService = getWebSocketService();
        wsService.setAuthInfo(response.data.token);
        return { success: true, message: '注册成功' };
      }
      return { success: false, message: response.message || '注册失败' };
    } catch (error) {
      return { success: false, message: '网络错误，请重试' };
    }
  }, []);

  const logout = useCallback(async () => {
    // console.log('[Auth] 开始退出登录...');
    
    // 清除 token
    await clearToken();
    setToken(null);
    setUser(null);
    
    // 断开 WebSocket 连接
    const wsService = getWebSocketService();
    // console.log('[Auth] 断开 WebSocket 连接');
    wsService.disconnect();
    
    // console.log('[Auth] 退出登录完成');
  }, []);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const response = await getUserProfile();
      if (response.code === 200 && response.data) {
        setUser(response.data);
      }
    } catch (error) {
      console.error('Refresh user failed:', error);
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
