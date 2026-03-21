import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.lg,
      paddingBottom: 100,
    },
    // 通知卡片
    notificationCard: {
      marginBottom: Spacing.md,
      borderRadius: BorderRadius.xl,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    notificationUnread: {
      backgroundColor: 'rgba(255, 107, 53, 0.05)',
      borderLeftWidth: 3,
      borderLeftColor: theme.primary,
    },
    notificationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: Spacing.lg,
      paddingBottom: Spacing.sm,
    },
    notificationIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: Spacing.md,
      position: 'relative',
    },
    redDot: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: '#ff4444',
      borderWidth: 2,
      borderColor: '#ffffff',
    },
    redDotInner: {
      flex: 1,
      borderRadius: 6,
      backgroundColor: '#ff4444',
    },
    notificationTitle: {
      flex: 1,
      fontSize: 15,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    notificationTime: {
      fontSize: 12,
      color: theme.textMuted,
    },
    deleteButton: {
      padding: Spacing.sm,
      marginLeft: 'auto',
    },
    notificationBody: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.lg,
    },
    notificationContent: {
      fontSize: 14,
      color: theme.textSecondary,
      lineHeight: 20,
    },
    // 图标背景色
    iconGame: {
      backgroundColor: 'rgba(255, 107, 53, 0.15)',
    },
    iconBooking: {
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
    },
    iconSystem: {
      backgroundColor: 'rgba(59, 130, 246, 0.15)',
    },
    // 空状态
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Spacing['6xl'],
    },
    emptyText: {
      fontSize: 16,
      color: theme.textMuted,
      marginTop: Spacing.md,
    },
  });
};
