import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { GlassCard } from './GlassCard';
import { LevelBadge } from './LevelBadge';
import { getStatusColor, getStatusText, BorderRadius, Spacing } from '@/constants/theme';
import type { Game } from '@/types';

interface GameCardProps {
  game: Game;
  onPress: () => void;
}

export function GameCard({ game, onPress }: GameCardProps) {
  const { theme } = useTheme();
  const statusColor = getStatusColor(game.status);
  const statusText = getStatusText(game.status);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <GlassCard style={styles.card}>
        {/* 顶部：发布人信息 */}
        <View style={styles.header}>
          <Image
            source={{ uri: game.publisherAvatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop' }}
            style={styles.avatar}
          />
          <View style={styles.publisherInfo}>
            <Text style={[styles.nickname, { color: theme.textPrimary }]}>
              {game.publisherNickname}
            </Text>
            <LevelBadge level={game.publisherLevel} size="small" />
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
          </View>
        </View>

        {/* 标题 */}
        <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={2}>
          {game.title}
        </Text>

        {/* 内容摘要（前 20 字） */}
        {game.content && game.content.trim() ? (
          <Text style={[styles.content, { color: theme.textSecondary }]} numberOfLines={2}>
            {game.content.length > 20 ? game.content.substring(0, 20) + '...' : game.content}
          </Text>
        ) : null}

        {/* 时间地点信息 */}
        <View style={styles.infoRow}>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            📅 {game.gameDate} {game.startTime}-{game.endTime}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.infoText, { color: theme.textSecondary }]} numberOfLines={1}>
            📍 {game.courtName}
          </Text>
        </View>

        {/* 封面图（如有） */}
        {game.coverMedia && game.coverMedia.length > 0 && (
          <Image
            source={{ uri: game.coverMedia[0] }}
            style={styles.coverImage}
          />
        )}

        {/* 底部：人数、等级要求 */}
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Text style={[styles.footerLabel, { color: theme.textMuted }]}>人数</Text>
            <Text style={[styles.footerValue, { color: theme.primary }]}>
              {game.currentParticipants}/{game.maxParticipants}
            </Text>
          </View>
          <View style={styles.footerItem}>
            <Text style={[styles.footerLabel, { color: theme.textMuted }]}>等级</Text>
            <Text style={[styles.footerValue, { color: theme.textSecondary }]}>
              {game.minLevel}-{game.maxLevel || 9}级
            </Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: Spacing.md,
  },
  publisherInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  nickname: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
  content: {
    fontSize: 14,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  infoRow: {
    marginBottom: Spacing.xs,
  },
  infoText: {
    fontSize: 13,
  },
  coverImage: {
    width: '100%',
    height: 150,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 20,
  },
  footerItem: {
    alignItems: 'center',
  },
  footerLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  footerValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});
