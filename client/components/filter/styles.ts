import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    // 弹窗遮罩
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    // 弹窗容器
    container: {
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      borderTopLeftRadius: BorderRadius['3xl'],
      borderTopRightRadius: BorderRadius['3xl'],
      maxHeight: '80%',
      paddingBottom: Spacing['3xl'],
    },
    // 头部
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    closeButton: {
      padding: Spacing.xs,
    },
    // 内容区域
    content: {
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.lg,
    },
    // 筛选项
    filterItem: {
      marginBottom: Spacing.xl,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textSecondary,
      marginBottom: Spacing.sm,
    },
    // 城市选择器
    cityInputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundTertiary,
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cityInput: {
      flex: 1,
      paddingVertical: Spacing.lg,
      fontSize: 15,
      color: theme.textPrimary,
    },
    cityDropdown: {
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      backgroundColor: theme.backgroundDefault,
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: `${theme.primary}30`,
      maxHeight: 150,
      marginTop: Spacing.xs,
      zIndex: 9999,
      elevation: 10,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
    },
    cityItem: {
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderLight,
    },
    cityItemText: {
      fontSize: 14,
      color: theme.textPrimary,
    },
    cityItemSelected: {
      backgroundColor: `${theme.primary}10`,
    },
    cityItemTextSelected: {
      color: theme.primary,
      fontWeight: '500',
    },
    // 日期选择器
    dateButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundTertiary,
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    dateButtonText: {
      flex: 1,
      fontSize: 15,
      color: theme.textPrimary,
    },
    dateButtonPlaceholder: {
      color: theme.textMuted,
    },
    // 等级选择器
    levelContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    levelButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.backgroundTertiary,
    },
    levelButtonActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    levelButtonText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    levelButtonTextActive: {
      color: '#FFFFFF',
    },
    // 底部按钮
    footer: {
      flexDirection: 'row',
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.lg,
      gap: Spacing.md,
    },
    resetButton: {
      flex: 1,
      paddingVertical: Spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BorderRadius.xl,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
    },
    resetButtonText: {
      fontSize: 15,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    confirmButton: {
      flex: 2,
      paddingVertical: Spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BorderRadius.xl,
      backgroundColor: theme.primary,
    },
    confirmButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    // 已选城市显示
    selectedCity: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    selectedCityText: {
      fontSize: 15,
      color: theme.textPrimary,
    },
  });
};
