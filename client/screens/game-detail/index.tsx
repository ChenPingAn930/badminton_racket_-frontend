import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useSafeSearchParams } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import { DecorativeBackground } from '@/components/DecorativeBackground';
import { GlassCard } from '@/components/GlassCard';
import { LevelBadge } from '@/components/LevelBadge';
import { GradientButton } from '@/components/GlassButton';
import { createStyles } from './styles';
import { getGameDetail, getGameCommentList, joinGame, quitGame } from '@/services/api';
import { getStatusColor, getStatusText } from '@/constants/theme';
import type { Game } from '@/types';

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

  const gameId = params.id;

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

  useEffect(() => {
    fetchGame();
  }, [fetchGame]);

  const handleJoin = useCallback(async () => {
    if (!game) return;
    setJoining(true);
    try {
      const response = await joinGame(game.id);
      if (response.code === 200) {
        Alert.alert('成功', '已加入约球');
        fetchGame();
      } else {
        Alert.alert('提示', response.message || '加入失败');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误');
    } finally {
      setJoining(false);
    }
  }, [game, fetchGame]);

  const handleQuit = useCallback(async () => {
    if (!game) return;
    Alert.alert('确认', '确定要退出约球吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        onPress: async () => {
          try {
            const response = await quitGame(game.id);
            if (response.code === 200) {
              Alert.alert('成功', '已退出约球');
              fetchGame();
            } else {
              Alert.alert('提示', response.message || '退出失败');
            }
          } catch (error) {
            Alert.alert('错误', '网络错误');
          }
        },
      },
    ]);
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

          {/* 参与者 */}
          <View style={styles.participantsSection}>
            <Text style={styles.sectionTitle}>已加入成员</Text>
            <View style={styles.participantsList}>
              {game.participants && game.participants.length > 0 ? (
                game.participants.map((p, index) => (
                  <View key={index} style={styles.participantItem}>
                    <Image
                      source={{ uri: p.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=88&h=88&fit=crop' }}
                      style={styles.participantAvatar}
                    />
                    <Text style={styles.participantName}>{p.nickname}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ color: theme.textMuted }}>暂无成员</Text>
              )}
            </View>
          </View>

          {/* 评论区域 */}
          <View style={styles.commentSection}>
            <Text style={styles.sectionTitle}>评论区</Text>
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
              <Text style={{ color: theme.textMuted, paddingVertical: 16 }}>暂无评论</Text>
            )}
          </View>
        </ScrollView>

        {/* 底部操作栏 */}
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.priceInfo}>
            <Text style={styles.priceLabel}>人均费用</Text>
            <Text style={styles.price}>¥{game.cost}</Text>
          </View>
          {game.status === 1 ? (
            isFull ? (
              <GradientButton title="已满员" onPress={() => {}} disabled style={styles.joinButton} />
            ) : (
              <GradientButton
                title={joining ? '加入中...' : '接受邀请'}
                onPress={handleJoin}
                disabled={joining}
                style={styles.joinButton}
              />
            )
          ) : (
            <GradientButton title={statusText} onPress={() => {}} disabled style={styles.joinButton} />
          )}
        </View>
      </DecorativeBackground>
    </Screen>
  );
}

import { Spacing } from '@/constants/theme';
