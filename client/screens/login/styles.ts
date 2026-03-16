import { StyleSheet, Dimensions } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

const { height } = Dimensions.get('window');

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.xl,
      paddingTop: height * 0.12,
      paddingBottom: Spacing['4xl'],
    },
    // Logo区域
    logoSection: {
      alignItems: 'center',
      marginBottom: Spacing['3xl'],
    },
    logoCard: {
      width: 100,
      height: 100,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.lg,
    },
    logoText: {
      fontSize: 48,
    },
    appName: {
      fontSize: 28,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: Spacing.xs,
    },
    appSlogan: {
      fontSize: 14,
      color: theme.textMuted,
    },
    // 表单区域
    formSection: {
      marginBottom: Spacing['2xl'],
    },
    formTitle: {
      fontSize: 22,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.xs,
    },
    formSubtitle: {
      fontSize: 14,
      color: theme.textMuted,
      marginBottom: Spacing['2xl'],
    },
    inputGroup: {
      marginBottom: Spacing.lg,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textSecondary,
      marginBottom: Spacing.sm,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderRadius: BorderRadius.xl,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
      paddingHorizontal: Spacing.lg,
    },
    inputIcon: {
      marginRight: Spacing.sm,
    },
    input: {
      flex: 1,
      paddingVertical: Spacing.lg,
      fontSize: 15,
      color: theme.textPrimary,
    },
    codeButton: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      borderRadius: BorderRadius.lg,
      backgroundColor: theme.primary,
    },
    codeButtonText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '500',
    },
    codeButtonDisabled: {
      backgroundColor: theme.textMuted,
    },
    // 按钮
    submitButton: {
      marginTop: Spacing['2xl'],
    },
    // 切换链接
    switchLink: {
      alignItems: 'center',
      marginTop: Spacing.xl,
    },
    switchText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    switchHighlight: {
      color: theme.primary,
      fontWeight: '600',
    },
    // 底部提示
    footer: {
      position: 'absolute',
      bottom: Spacing['3xl'],
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    footerText: {
      fontSize: 12,
      color: theme.textMuted,
      textAlign: 'center',
    },
    linkText: {
      color: theme.primary,
    },
  });
};
