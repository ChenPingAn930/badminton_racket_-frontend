import { StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';
import { Spacing, BorderRadius } from '@/constants/theme';

type Theme = ReturnType<typeof getTheme>;

function getTheme(colorScheme?: 'dark' | 'light' | null) {
  const isDark = colorScheme === 'dark';
  const theme = Colors[colorScheme ?? 'light'];

  return {
    theme,
    isDark,
  };
}

export const createStyles = (theme: any) =>
  StyleSheet.create({
    scrollContent: {
      padding: Spacing.lg,
      paddingTop: Spacing.xl,
      paddingBottom: 120, // 为底部操作栏留出空间
    },

    // 订单状态卡片
    statusCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.xl,
      backgroundColor: theme.primary + '15',
      borderWidth: 1,
      borderColor: theme.primary + '40',
    },
    statusText: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.primary,
      textAlign: 'center',
    },
    statusSubtext: {
      fontSize: 13,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: Spacing.xs,
    },

    // 场馆信息卡片
    venueCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.lg,
    },
    venueName: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: Spacing.md,
    },
    venueRating: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: Spacing.sm,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.sm,
    },
    infoText: {
      fontSize: 14,
      color: theme.textSecondary,
      marginLeft: Spacing.sm,
    },
    addressText: {
      fontSize: 13,
      color: theme.textMuted,
      marginLeft: Spacing.sm,
      flex: 1,
    },
    phoneText: {
      fontSize: 14,
      color: theme.primary,
      marginLeft: Spacing.sm,
      fontWeight: '600',
    },

    // 订单基础信息
    orderInfoCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.lg,
      backgroundColor: theme.backgroundCard + '50',
    },
    orderInfoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: Spacing.xs,
    },
    orderInfoLabel: {
      fontSize: 13,
      color: theme.textMuted,
    },
    orderInfoValue: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '500',
    },

    // 预约信息卡片
    bookingCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.lg,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.lg,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: Spacing.sm,
    },
    detailLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    detailLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      marginLeft: Spacing.sm,
    },
    detailValue: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
    },

    // 价格明细卡片
    priceCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.lg,
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: Spacing.sm,
    },
    priceLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    priceValue: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    discountValue: {
      color: theme.error,
    },
    totalRow: {
      marginTop: Spacing.md,
      paddingTop: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.borderLight,
    },
    totalLabel: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    totalValue: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.primary,
    },

    // 支付信息（只读）
    paymentInfoCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.lg,
      backgroundColor: theme.backgroundCard + '50',
    },
    paymentMethodRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.sm,
    },
    paymentMethodText: {
      fontSize: 14,
      color: theme.textPrimary,
      marginLeft: Spacing.sm,
      fontWeight: '500',
    },

    // 温馨提示
    tipsCard: {
      marginBottom: Spacing.lg,
      padding: Spacing.lg,
      backgroundColor: theme.backgroundCard + '30',
      borderLeftWidth: 3,
      borderLeftColor: theme.primary,
    },
    tipsTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.sm,
    },
    tipsItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: Spacing.xs,
    },
    tipsDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.primary,
      marginTop: 6,
      marginRight: Spacing.sm,
    },
    tipsText: {
      flex: 1,
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 20,
    },

    // 底部操作栏
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.backgroundRoot,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.borderLight,
    },
    amountSection: {
      flexDirection: 'row',
      alignItems: 'baseline',
      marginBottom: Spacing.md,
    },
    amountLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      marginRight: Spacing.sm,
    },
    amountValue: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.primary,
    },
    buttonGroup: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    cancelButton: {
      flex: 1,
      height: 44,
      borderRadius: BorderRadius.md,
      backgroundColor: theme.backgroundCard,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    secondaryButton: {
      flex: 1,
      height: 44,
      borderRadius: BorderRadius.md,
      backgroundColor: theme.backgroundCard,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    primaryButton: {
      flex: 2,
    },
  });
