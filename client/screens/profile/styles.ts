import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing['2xl'],
      paddingBottom: 100,
    },
    // 用户卡片
    userCard: {
      alignItems: 'center',
      marginBottom: Spacing['2xl'],
      paddingVertical: Spacing['2xl'],
    },
    avatarSection: {
      marginBottom: Spacing.lg,
    },
    avatarWrapper: {
      position: 'relative',
    },
    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
      borderWidth: 3,
      borderColor: theme.primary,
    },
    editIcon: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: '#FFFFFF',
    },
    infoSection: {
      alignItems: 'center',
      width: '100%',
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.sm,
      gap: Spacing.sm,
    },
    nickname: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    phone: {
      fontSize: 14,
      color: theme.textMuted,
      marginBottom: Spacing.sm,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    locationText: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    editHint: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.md,
      paddingHorizontal: Spacing.lg,
    },
    editHintText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    // 菜单项
    menuSection: {
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textMuted,
      marginBottom: Spacing.sm,
      marginLeft: Spacing.xs,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    menuItemLast: {
      borderBottomWidth: 0,
    },
    menuIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: `${theme.primary}15`,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: Spacing.md,
    },
    menuText: {
      flex: 1,
      fontSize: 15,
      color: theme.textPrimary,
    },
    menuArrow: {
      marginLeft: Spacing.sm,
    },
    // 未读红点徽章
    unreadBadge: {
      backgroundColor: '#FF3B30',
      borderRadius: 10,
      minWidth: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6,
      marginRight: Spacing.xs,
    },
    unreadBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    // 退出按钮
    logoutButton: {
      marginTop: Spacing['2xl'],
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.xl,
      borderWidth: 1,
      borderColor: '#FF6B35',
      backgroundColor: 'rgba(255, 107, 53, 0.1)',
      alignItems: 'center',
    },
    logoutButtonText: {
      fontSize: 15,
      fontWeight: '500',
      color: '#FF6B35',
    },
    // 未登录状态
    unauthorizedContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
    },
    unauthorizedCard: {
      alignItems: 'center',
      padding: Spacing['2xl'],
    },
    unauthorizedTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.textPrimary,
      marginTop: Spacing.lg,
      marginBottom: Spacing.sm,
    },
    unauthorizedDesc: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: Spacing.xl,
    },
    loginButton: {
      backgroundColor: theme.primary,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing['2xl'],
      borderRadius: BorderRadius.xl,
    },
    loginButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
};
