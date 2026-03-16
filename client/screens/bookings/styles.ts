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
    // 预约卡片
    bookingCard: {
      marginBottom: Spacing.md,
      borderRadius: BorderRadius.xl,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    bookingHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderLight,
    },
    bookingDate: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    statusBadge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '500',
    },
    // 待付款
    statusPending: {
      backgroundColor: '#FFF3CD',
    },
    statusPendingText: {
      color: '#856404',
    },
    // 已支付
    statusPaid: {
      backgroundColor: '#D4EDDA',
    },
    statusPaidText: {
      color: '#155724',
    },
    // 已取消
    statusCancelled: {
      backgroundColor: '#F8D7DA',
    },
    statusCancelledText: {
      color: '#721C24',
    },
    // 已退款
    statusRefunded: {
      backgroundColor: '#E2E3E5',
    },
    statusRefundedText: {
      color: '#383D41',
    },
    bookingBody: {
      padding: Spacing.lg,
    },
    courtName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.xs,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.sm,
    },
    timeIcon: {
      marginRight: Spacing.sm,
    },
    timeText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: Spacing.md,
      paddingTop: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.borderLight,
    },
    priceLabel: {
      fontSize: 14,
      color: theme.textMuted,
    },
    priceValue: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.primary,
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
