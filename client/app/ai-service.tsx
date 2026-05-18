import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { Screen } from '@/components/Screen';
import { GlassCard } from '@/components/GlassCard';
import { aiServiceChat, getChatList, getChatHistory } from '@/services/api';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatSession {
  chatId: string;
  title: string;
  messages: Message[];
  lastMessage: Date;
}



// 生成12位chatid：时间戳后8位 + UUID前4位
const generateChatId = (): string => {
  const timestamp = Date.now().toString().slice(-8);
  const uuid = Math.random().toString(36).substring(2, 6);
  return timestamp + uuid;
};

export default function AiServiceScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const [isWeb, setIsWeb] = useState(false);
  
  // 会话状态
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 初始化
  useEffect(() => {
    setIsWeb(Platform.OS === 'web');
    loadSessions();
  }, []);

  // 加载会话列表
  const loadSessions = async () => {
    try {
      const response = await getChatList();
      if (response.code === 200 && response.data) {
        const sessions = response.data.map(session => ({
          chatId: session.sessionId,
          title: `咨询 ${session.sessionId}`,
          messages: [],
          lastMessage: new Date(session.updatedAt)
        }));
        setSessions(sessions);
        if (sessions.length > 0) {
          setCurrentChatId(sessions[0].chatId);
          await loadChatHistory(sessions[0].chatId);
        }
      } else {
        console.error('获取聊天列表失败:', response.message);
      }
    } catch (error) {
      console.error('加载会话失败:', error);
    }
  };

  // 加载聊天历史记录
  const loadChatHistory = async (chatId: string) => {
    try {
      const response = await getChatHistory(chatId);
      if (response.code === 200 && response.data) {
        const messages = response.data.map(msg => ({
          id: msg.id.toString(),
          text: msg.content,
          isUser: msg.role === 'user',
          timestamp: new Date(msg.createdAt)
        }));
        setSessions(prev => prev.map(s => 
          s.chatId === chatId ? { ...s, messages } : s
        ));
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        console.error('获取聊天历史失败:', response.message);
      }
    } catch (error) {
      console.error('加载聊天历史失败:', error);
    }
  };

  // 保存会话列表 - 已移除，改为后端存储
  // const saveSessions = async (newSessions: ChatSession[]) => { ... };


  // 创建新会话
  const createNewSession = useCallback(() => {
    const newChatId = generateChatId();
    const newSession: ChatSession = {
      chatId: newChatId,
      title: '新咨询',
      messages: [],
      lastMessage: new Date(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentChatId(newChatId);
  }, []);

  // 切换会话
  const switchSession = async (chatId: string) => {
    setCurrentChatId(chatId);
    setInputText('');
    await loadChatHistory(chatId);
  };

  // 删除会话 - 仅前端移除，后端暂无删除接口
  const deleteSession = (chatId: string) => {
    const newSessions = sessions.filter(s => s.chatId !== chatId);
    setSessions(newSessions);
    
    // 如果删除的是当前会话，切换到另一个
    if (chatId === currentChatId && newSessions.length > 0) {
      setCurrentChatId(newSessions[0].chatId);
    } else if (newSessions.length === 0) {
      createNewSession();
    }
  };

  // 获取当前会话
  const currentSession = sessions.find(s => s.chatId === currentChatId);
  const messages = currentSession?.messages || [];

  // 自动滚动到底部
  useEffect(() => {
    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    // 更新当前会话（添加用户消息）
    const updatedSessions = sessions.map(s => {
      if (s.chatId === currentChatId) {
        return {
          ...s,
          messages: [...s.messages, userMessage],
          lastMessage: new Date(),
        };
      }
      return s;
    });
    
    setSessions(updatedSessions);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await aiServiceChat(userMessage.text, currentChatId);
      
      if (response.code === 200 && response.data?.response) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: response.data.response,
          isUser: false,
          timestamp: new Date(),
        };
        
        // 基于已更新的session添加AI回复
        const updatedSessionsWithAI = updatedSessions.map(s => {
          if (s.chatId === currentChatId) {
            return {
              ...s,
              messages: [...s.messages, aiMessage],
              lastMessage: new Date(),
            };
          }
          return s;
        });
        
        setSessions(updatedSessionsWithAI);
      } else {
        // 错误消息
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: '抱歉，服务暂时不可用，请稍后再试。',
          isUser: false,
          timestamp: new Date(),
        };
        
        const updatedSessionsWithError = updatedSessions.map(s => {
          if (s.chatId === currentChatId) {
            return {
              ...s,
              messages: [...s.messages, errorMessage],
              lastMessage: new Date(),
            };
          }
          return s;
        });
        
        setSessions(updatedSessionsWithError);
      }
    } catch (error) {
      console.error('AI服务请求失败:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: '网络错误，请检查网络连接后重试。',
        isUser: false,
        timestamp: new Date(),
      };
      
      const updatedSessionsWithError = updatedSessions.map(s => {
        if (s.chatId === currentChatId) {
          return {
            ...s,
            messages: [...s.messages, errorMessage],
            lastMessage: new Date(),
          };
        }
        return s;
      });
      
      setSessions(updatedSessionsWithError);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return '今天';
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN');
    }
  };

  // 左侧咨询记录列表面板
  const renderSessionList = () => (
    <GlassCard style={{
      width: isWeb ? 280 : '100%',
      height: isWeb ? '100%' : undefined,
      borderRightWidth: isWeb ? 1 : 0,
      borderRightColor: 'rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* 头部 */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
      }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: theme.textPrimary }}>
          咨询记录
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: theme.primary,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 6,
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={createNewSession}
        >
          <FontAwesome6 name="plus" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
          <Text style={{ fontSize: 12, color: '#FFFFFF', fontWeight: '500' }}>新咨询</Text>
        </TouchableOpacity>
      </View>

      {/* 会话列表 */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {sessions.map((session) => (
          <TouchableOpacity
            key={session.chatId}
            style={{
              padding: 12,
              backgroundColor: session.chatId === currentChatId
                ? `${theme.primary}15`
                : 'transparent',
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(0,0,0,0.03)',
            }}
            onPress={() => switchSession(session.chatId)}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <FontAwesome6
                name="comment-dots"
                size={14}
                color={session.chatId === currentChatId ? theme.primary : theme.textMuted}
                style={{ marginRight: 8 }}
              />
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  fontSize: 13,
                  color: session.chatId === currentChatId ? theme.primary : theme.textPrimary,
                  fontWeight: session.chatId === currentChatId ? '600' : '400',
                }}
              >
                {session.title}
              </Text>
              {session.messages.length > 0 && (
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation();
                    deleteSession(session.chatId);
                  }}
                  style={{ padding: 4 }}
                >
                  <FontAwesome6 name="trash" size={12} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>
            {session.messages.length > 0 && (
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  color: theme.textMuted,
                  marginTop: 4,
                  marginLeft: 22,
                }}
              >
                {session.messages[session.messages.length - 1].text}
              </Text>
            )}
            <Text
              style={{
                fontSize: 10,
                color: theme.textMuted,
                marginTop: 4,
                marginLeft: 22,
              }}
            >
              {formatDate(session.lastMessage)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </GlassCard>
  );

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={insets.top}
      >
        <View style={{ flex: 1, flexDirection: isWeb ? 'row' : 'column' }}>
          {/* 左侧咨询记录列表 - 仅Web端显示 */}
          {isWeb && renderSessionList()}

          {/* 右侧聊天区域 */}
          <View style={{ flex: 1, flexDirection: 'column' }}>
            {/* 顶部标题栏 */}
            <GlassCard style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(0,0,0,0.05)',
            }}>
              <View style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: `${theme.primary}15`,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
              }}>
                <FontAwesome6 name="robot" size={20} color={theme.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: theme.textPrimary }}>
                  小团团
                </Text>
                <Text style={{ fontSize: 12, color: theme.textMuted }}>
                  羽毛球约球平台的智能客服
                </Text>
              </View>
            </GlassCard>

            {/* 消息列表 */}
            <ScrollView
              ref={scrollViewRef}
              style={{ flex: 1, backgroundColor: 'transparent' }}
              contentContainerStyle={{ padding: 16 }}
              showsVerticalScrollIndicator={false}
            >
              {messages.length === 0 && (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 }}>
                  <FontAwesome6 name="comments" size={48} color={theme.textMuted} style={{ opacity: 0.3, marginBottom: 16 }} />
                  <Text style={{ fontSize: 14, color: theme.textMuted, textAlign: 'center' }}>
                    您好！我是智能客服小团团{'\n'}请问有什么可以帮您的？
                  </Text>
                </View>
              )}

              {messages.map((message) => (
                <View
                  key={message.id}
                  style={{
                    flexDirection: message.isUser ? 'row-reverse' : 'row',
                    marginBottom: 16,
                    alignItems: 'flex-end',
                  }}
                >
                  {/* 头像 */}
                  <View style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: message.isUser ? `${theme.primary}15` : `${theme.primary}25`,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginHorizontal: 8,
                  }}>
                    <FontAwesome6
                      name={message.isUser ? 'user' : 'robot'}
                      size={14}
                      color={message.isUser ? theme.primary : theme.primary}
                    />
                  </View>

                  {/* 消息气泡 */}
                  <View style={{ maxWidth: '75%' }}>
                    <View
                      style={{
                        padding: 12,
                        borderRadius: 16,
                        borderBottomRightRadius: message.isUser ? 4 : 16,
                        borderBottomLeftRadius: message.isUser ? 16 : 4,
                        backgroundColor: message.isUser
                          ? theme.primary
                          : isDark ? '#2A2A2A' : '#FFFFFF',
                        borderWidth: message.isUser ? 0 : 1,
                        borderColor: 'rgba(0,0,0,0.05)',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          lineHeight: 20,
                          color: message.isUser ? '#FFFFFF' : theme.textPrimary,
                        }}
                      >
                        {message.text}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontSize: 10,
                        color: theme.textMuted,
                        marginTop: 4,
                        textAlign: message.isUser ? 'right' : 'left',
                        paddingHorizontal: 4,
                      }}
                    >
                      {formatTime(message.timestamp)}
                    </Text>
                  </View>
                </View>
              ))}

              {/* 加载指示器 */}
              {isLoading && (
                <View style={{ flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' }}>
                  <View style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: `${theme.primary}25`,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginHorizontal: 8,
                  }}>
                    <FontAwesome6 name="robot" size={14} color={theme.primary} />
                  </View>
                  <View style={{
                    padding: 12,
                    borderRadius: 16,
                    borderBottomLeftRadius: 4,
                    backgroundColor: isDark ? '#2A2A2A' : '#FFFFFF',
                    borderWidth: 1,
                    borderColor: 'rgba(0,0,0,0.05)',
                  }}>
                    <ActivityIndicator size="small" color={theme.primary} />
                  </View>
                </View>
              )}
            </ScrollView>

            {/* 底部输入框 */}
            <GlassCard style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderTopWidth: 1,
              borderTopColor: 'rgba(0,0,0,0.05)',
            }}>
              <TextInput
                style={{
                  flex: 1,
                  fontSize: 14,
                  color: theme.textPrimary,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  backgroundColor: isDark ? '#333333' : '#FFF4F0',
                  borderRadius: 20,
                  maxHeight: 100,
                }}
                placeholder="请输入您的问题..."
                placeholderTextColor={theme.textMuted}
                value={inputText}
                onChangeText={setInputText}
                multiline
                editable={!isLoading}
              />
              <TouchableOpacity
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: inputText.trim() && !isLoading ? theme.primary : `${theme.primary}40`,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: 8,
                }}
                onPress={handleSend}
                disabled={!inputText.trim() || isLoading}
                activeOpacity={0.7}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <FontAwesome6 name="paper-plane" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </GlassCard>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
