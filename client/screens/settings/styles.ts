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
    // 设置分组
    settingSection: {
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textMuted,
      marginBottom: Spacing.sm,
      marginLeft: Spacing.xs,
    },
    settingCard: {
      borderRadius: BorderRadius.xl,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    settingItemLast: {
      borderBottomWidth: 0,
    },
    settingIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: Spacing.md,
    },
    settingText: {
      flex: 1,
      fontSize: 15,
      color: theme.textPrimary,
    },
    settingArrow: {
      marginLeft: Spacing.sm,
    },
    // 版本信息
    versionSection: {
      alignItems: 'center',
      marginTop: Spacing['3xl'],
    },
    versionText: {
      fontSize: 13,
      color: theme.textMuted,
    },
    // 退出按钮
    logoutButton: {
      marginTop: Spacing['2xl'],
      marginHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.xl,
      borderWidth: 1,
      borderColor: '#FF6B35',
      backgroundColor: 'rgba(255, 107, 53, 0.1)',
      alignItems: 'center',
    },
    logoutText: {
      fontSize: 15,
      fontWeight: '500',
      color: '#FF6B35',
    },
    // 弹窗样式
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      width: '85%',
      backgroundColor: '#FFFFFF',
      borderRadius: BorderRadius['2xl'],
      padding: Spacing.xl,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      textAlign: 'center',
      marginBottom: Spacing.lg,
    },
    modalInput: {
      backgroundColor: theme.backgroundTertiary,
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      fontSize: 15,
      color: theme.textPrimary,
      marginBottom: Spacing.md,
      borderWidth: 1,
      borderColor: theme.border,
    },
    modalButtons: {
      flexDirection: 'row',
      marginTop: Spacing.lg,
      gap: Spacing.md,
    },
    modalButton: {
      flex: 1,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.xl,
      alignItems: 'center',
    },
    modalButtonCancel: {
      backgroundColor: theme.backgroundTertiary,
      borderWidth: 1,
      borderColor: theme.border,
    },
    modalButtonConfirm: {
      backgroundColor: theme.primary,
    },
    modalButtonText: {
      fontSize: 15,
      fontWeight: '500',
    },
    modalButtonTextCancel: {
      color: theme.textSecondary,
    },
    modalButtonTextConfirm: {
      color: '#FFFFFF',
    },
  });
};
