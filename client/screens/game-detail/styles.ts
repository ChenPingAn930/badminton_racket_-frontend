import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 120,
    },
    // 发布人信息
    publisherSection: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      marginRight: Spacing.md,
    },
    publisherInfo: {
      flex: 1,
    },
    nickname: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    // 标题区
    titleSection: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.lg,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: Spacing.sm,
    },
    content: {
      fontSize: 15,
      color: theme.textSecondary,
      lineHeight: 22,
    },
    // 信息卡片
    infoSection: {
      paddingHorizontal: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    infoRowLast: {
      borderBottomWidth: 0,
    },
    infoIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: `${theme.primary}15`,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: Spacing.md,
    },
    infoLabel: {
      flex: 1,
      fontSize: 14,
      color: theme.textSecondary,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textPrimary,
    },
    // 封面图
    coverSection: {
      paddingHorizontal: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    coverImage: {
      width: '100%',
      height: 200,
      borderRadius: BorderRadius.lg,
    },
    // 参与者
    participantsSection: {
      paddingHorizontal: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.md,
    },
    participantsList: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    participantItem: {
      alignItems: 'center',
      marginRight: Spacing.md,
      marginBottom: Spacing.md,
    },
    participantAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      marginBottom: 4,
      borderWidth: 2,
      borderColor: theme.primary,
    },
    participantName: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    // 底部操作栏
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    priceInfo: {
      flex: 1,
    },
    priceLabel: {
      fontSize: 12,
      color: theme.textMuted,
    },
    price: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.primary,
    },
    joinButton: {
      minWidth: 140,
    },
    // 评论区域
    commentSection: {
      paddingHorizontal: Spacing.lg,
    },
    commentItem: {
      flexDirection: 'row',
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    commentAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      marginRight: Spacing.sm,
    },
    commentContent: {
      flex: 1,
    },
    commentNickname: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    commentText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    commentTime: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 4,
    },
  });
};
