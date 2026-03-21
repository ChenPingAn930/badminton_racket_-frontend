import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeSearchParams } from '@/hooks/useSafeRouter';
import { useAuth } from '@/contexts/AuthContext';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { LevelBadge } from '@/components/LevelBadge';
import { GradientButton } from '@/components/GlassButton';
import { createStyles } from './styles';
import { getGameDetail, getGameCommentList, joinGame, quitGame, cancelGame, publishGameComment } from '@/services/api';
import { getStatusColor, getStatusText } from '@/constants/theme';
import type { Game } from '@/types';
import Toast from 'react-native-toast-message';

export default function GameDetailScreen() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useSafeSearchParams<{ id: number }>();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [quitting, setQuitting] = useState(false);

  const gameId = params.id;
  const { user } = useAuth();

  // 判断当前用户是否已加入该约球
  const hasJoined = useMemo(() => {
    if (!game || !user) {
      console.log('[hasJoined] 未加入：game 或 user 为空', { hasGame: !!game, hasUser: !!user });
      return false;
    }
    
    // 检查参与者列表中是否有当前用户
    if (game.participants && game.participants.length > 0) {
      const joined = game.participants.some(p => p.userId === user.userId);
      console.log('[hasJoined] 检查参与者列表', { hasParticipants: game.participants.length, joined });
      return joined;
    }
    
    // 兼容旧数据：如果没有参与者列表，根据人数判断
    // 注意：这种判断方式不准确，建议后端返回 participants 列表
    const compatible = game.currentParticipants > 0 && game.status === 1;
    console.log('[hasJoined] 使用兼容模式判断', { currentParticipants: game.currentParticipants, status: game.status, result: compatible });
    return compatible;
  }, [game, user]);

  const fetchGame = useCallback(async () => {
    if (!gameId) return;
    try {
      const response = await getGameDetail(gameId);
      if (response.code === 200 && response.data) {
        setGame(response.data);
        // 加载评论数据
        fetchComments(gameId);
      }
    } catch (error) {
      console.error('Failed to fetch game:', error);
    } finally {
      setLoading(false);
    }
  }, [gameId]);

  const fetchComments = useCallback(async (inviteId: number) => {
    setCommentLoading(true);
    try {
      const response = await getGameCommentList({ inviteId, pageNum: 1, pageSize: 20 });
      if (response.code === 200 && response.data) {
        setComments(response.data.records || []);
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setCommentLoading(false);
    }
  }, []);

  // 发布评论
  const handlePublishComment = useCallback(async () => {
    if (!commentContent.trim() || !game) return;
    
    if (commentContent.trim().length < 1) {
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '评论内容不能为空',
        position: 'top',
        visibilityTime: 2000,
      });
      return;
    }

    setPublishing(true);
    try {
      const response = await publishGameComment({
        inviteId: game.id,
        content: commentContent.trim(),
        parentId: 0, // 一级评论
      });

      if (response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '成功',
          text2: '评论发布成功',
          position: 'top',
          visibilityTime: 2000,
        });
        
        // 清空输入框
        setCommentContent('');
        
        // 重新加载评论列表
        fetchComments(game.id);
      } else {
        const errorMessage = response.message || '评论发布失败';
        Toast.show({
          type: 'error',
          text1: '错误',
          text2: errorMessage,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('发布评论失败:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '网络错误，请稍后重试',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setPublishing(false);
    }
  }, [commentContent, game, fetchComments]);

  useEffect(() => {
    fetchGame();
  }, [fetchGame]);

  const handleJoin = useCallback(async () => {
    if (!game) return;
    setJoining(true);
    try {
      console.log('=== 开始加入约球 ===');
      console.log('约球 ID:', game.id);
      const response = await joinGame(game.id);
      console.log('后端响应:', response);
      
      if (response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '成功',
          text2: '已加入约球',
          position: 'top',
          visibilityTime: 2000,
          onHide: () => {
            fetchGame();
          },
        });
      } else {
        // 优先显示后端返回的详细错误信息
        const errorMessage = response.message || '加入失败';
        console.log('显示错误提示:', errorMessage);
        Toast.show({
          type: 'error',
          text1: '错误',
          text2: errorMessage,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('加入约球失败:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '网络错误，请稍后重试',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setJoining(false);
    }
  }, [game, fetchGame]);

  // 取消约球（发起人专用）
  const handleCancel = useCallback(async () => {
    if (!game) return;
    Toast.show({
      type: 'info',
      text1: '确认取消',
      text2: '确定要取消这个约球吗？取消后无法恢复',
      position: 'top',
      visibilityTime: 5000,
      onPress: () => {
        performCancel();
      },
    });
  }, [game]);

  // 执行取消操作的独立函数
  const performCancel = useCallback(async () => {
    try {
      const response = await cancelGame(game.id);
      if (response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '成功',
          text2: '约球已取消',
          position: 'top',
          visibilityTime: 2000,
          onHide: () => {
            fetchGame();
          },
        });
      } else {
        const errorMessage = response.message || '取消失败';
        Toast.show({
          type: 'error',
          text1: '错误',
          text2: errorMessage,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('取消约球失败:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '网络错误，请稍后重试',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  }, [game, fetchGame]);

  const handleQuit = useCallback(async () => {
    if (!game) return;
    // 使用 Toast 确认（因为 Alert 在 Web 端可能不工作）
    Toast.show({
      type: 'info',
      text1: '确认退出',
      text2: '确定要退出约球吗？',
      position: 'top',
      visibilityTime: 5000,
      onPress: () => {
        // 用户点击 Toast 时执行退出
        performQuit();
      },
    });
  }, [game]);

  // 执行退出操作的独立函数
  const performQuit = useCallback(async () => {
    if (!game) return;
    setQuitting(true);
    try {
      const response = await quitGame(game.id);
      if (response.code === 200) {
        Toast.show({
          type: 'success',
          text1: '成功',
          text2: '已退出约球',
          position: 'top',
          visibilityTime: 2000,
          onHide: () => {
            fetchGame();
          },
        });
      } else {
        // 优先显示后端返回的详细错误信息
        const errorMessage = response.message || '退出失败';
        Toast.show({
          type: 'error',
          text1: '错误',
          text2: errorMessage,
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('退出约球失败:', error);
      Toast.show({
        type: 'error',
        text1: '错误',
        text2: '网络错误，请稍后重试',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setQuitting(false);
    }
  }, [game, fetchGame]);

  if (loading) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
      </Screen>
    );
  }

  if (!game) {
    return (
      <Screen backgroundColor={theme.backgroundRoot}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>约球不存在</Text>
        </View>
      </Screen>
    );
  }

  const statusColor = getStatusColor(game.status);
  const statusText = getStatusText(game.status);
  const isFull = game.currentParticipants >= game.maxParticipants;

  return (
    <Screen backgroundColor="transparent" statusBarStyle={isDark ? 'light' : 'dark'}>
      <DecorativeBackground>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 发布人信息 */}
          <View style={styles.publisherSection}>
            <Image
              source={{ uri: game.publisherAvatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop' }}
              style={styles.avatar}
            />
            <View style={styles.publisherInfo}>
              <Text style={styles.nickname}>{game.publisherNickname}</Text>
              <LevelBadge level={game.publisherLevel} size="small" />
            </View>
            <View style={{ backgroundColor: `${statusColor}20`, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
              <Text style={{ color: statusColor, fontWeight: '500' }}>{statusText}</Text>
            </View>
          </View>

          {/* 标题区 */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{game.title}</Text>
            <Text style={styles.content}>{game.content}</Text>
          </View>

          {/* 封面图 */}
          {game.coverMedia && game.coverMedia.length > 0 && (
            <View style={styles.coverSection}>
              <Image source={{ uri: game.coverMedia[0] }} style={styles.coverImage} />
            </View>
          )}

          {/* 信息卡片 */}
          <View style={styles.infoSection}>
            <GlassCard style={{ padding: 0 }}>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="calendar" size={14} color={theme.primary} />
                </View>
                <Text style={styles.infoLabel}>日期</Text>
                <Text style={styles.infoValue}>{game.gameDate}</Text>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="clock" size={14} color={theme.primary} />
                </View>
                <Text style={styles.infoLabel}>时间</Text>
                <Text style={styles.infoValue}>{game.startTime} - {game.endTime}</Text>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="location-dot" size={14} color={theme.primary} />
                </View>
                <Text style={styles.infoLabel}>场馆</Text>
                <Text style={styles.infoValue}>{game.courtName}</Text>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="users" size={14} color={theme.primary} />
                </View>
                <Text style={styles.infoLabel}>人数</Text>
                <Text style={styles.infoValue}>{game.currentParticipants}/{game.maxParticipants}</Text>
              </View>
              <View style={[styles.infoRow, styles.infoRowLast]}>
                <View style={styles.infoIcon}>
                  <FontAwesome6 name="ranking-star" size={14} color={theme.primary} />
                </View>
                <Text style={styles.infoLabel}>等级要求</Text>
                <Text style={styles.infoValue}>{game.minLevel}-{game.maxLevel || 9}级</Text>
              </View>
            </GlassCard>
          </View>

          {/* 评论区域 */}
          <View style={styles.commentSection}>
            <Text style={styles.sectionTitle}>评论区 ({comments.length})</Text>
            {commentLoading ? (
              <ActivityIndicator size="small" color={theme.primary} style={{ paddingVertical: 16 }} />
            ) : comments && comments.length > 0 ? (
              comments.map((comment, index) => (
                <View key={index} style={styles.commentItem}>
                  <Image
                    source={{ uri: comment.user?.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=72&h=72&fit=crop' }}
                    style={styles.commentAvatar}
                  />
                  <View style={styles.commentContent}>
                    <Text style={styles.commentNickname}>{comment.user?.nickname}</Text>
                    <Text style={styles.commentText}>{comment.content}</Text>
                    <Text style={styles.commentTime}>{comment.createdAt}</Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={{ color: theme.textMuted, paddingVertical: 16 }}>暂无评论，快来抢沙发吧</Text>
            )}

            {/* 评论输入框 */}
            <View style={styles.commentInputContainer}>
              <View style={styles.commentInputWrapper}>
                <TextInput
                  style={styles.commentInput}
                  placeholder="写下你的评论..."
                  placeholderTextColor={theme.textMuted}
                  value={commentContent}
                  onChangeText={setCommentContent}
                  multiline
                  maxLength={200}
                  editable={!publishing}
                />
                <View style={styles.commentInputFooter}>
                  <Text style={styles.commentInputHint}>{commentContent.length}/200</Text>
                  <TouchableOpacity
                    style={[
                      styles.publishButton,
                      (!commentContent.trim() || publishing) && styles.publishButtonDisabled,
                    ]}
                    onPress={handlePublishComment}
                    disabled={!commentContent.trim() || publishing}
                  >
                    <Text style={styles.publishButtonText}>
                      {publishing ? '发布中...' : '发布'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* 底部操作栏 */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
          {game.status === 1 ? (
            isFull ? (
              <GradientButton title="已满员" onPress={() => {}} disabled style={styles.joinButton} />
            ) : (
              <GradientButton
                title={joining ? '加入中...' : '接受邀请'}
                onPress={handleJoin}
                disabled={joining}
                style={styles.joinButton}
                variant="primary"
              />
            )
          ) : (
            <GradientButton title={statusText} onPress={() => {}} disabled style={styles.joinButton} />
          )}
          
          {/* 取消约球按钮：只有发起人才能看到 */}
          {game.status === 1 && (
            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: `${theme.error}20` }]}
              onPress={handleCancel}
              disabled={cancelling}
              activeOpacity={0.7}
            >
              <Text style={[styles.cancelButtonText, { color: theme.error }]}>
                {cancelling ? '取消中...' : '取消约球'}
              </Text>
            </TouchableOpacity>
          )}
          
          {/* 退出按钮：只有已加入的普通用户才能看到（发布者看到的是取消按钮） */}
          {hasJoined && (
            <TouchableOpacity
              style={[styles.quitButton, { backgroundColor: `${theme.error}20` }]}
              onPress={handleQuit}
              disabled={quitting}
              activeOpacity={0.7}
            >
              <Text style={[styles.quitButtonText, { color: theme.error }]}>
                {quitting ? '退出中...' : '退出约球'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </DecorativeBackground>
    </Screen>
  );
}

import { Spacing } from '@/constants/theme';
