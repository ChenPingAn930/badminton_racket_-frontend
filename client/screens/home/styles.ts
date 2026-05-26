import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.xl,
      paddingBottom: 100,
    },
    // 搜索栏
    searchContainer: {
      marginBottom: Spacing.lg,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: BorderRadius.xl,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    // AI 按钮
    aiButton: {
      padding: Spacing.sm,
      marginRight: Spacing.xs,
    },
    searchIcon: {
      marginRight: Spacing.sm,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: theme.textPrimary,
    },
    searchPlaceholder: {
      color: theme.textMuted,
    },
    // 筛选按钮
    filterButton: {
      padding: Spacing.sm,
      marginLeft: Spacing.sm,
    },
    // 已选筛选条件展示
    filterDisplayContainer: {
      marginBottom: Spacing.lg,
    },
    filterDisplayBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: BorderRadius.xl,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.sm,
      borderWidth: 1,
      borderColor: `${theme.primary}30`,
    },
    filterDisplayText: {
      flex: 1,
      fontSize: 13,
      color: theme.textPrimary,
    },
    // 提示设置城市
    promptContainer: {
      marginTop: Spacing.xl,
    },
    promptContent: {
      alignItems: 'center',
      paddingVertical: Spacing['2xl'],
    },
    promptTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      marginTop: Spacing.lg,
    },
    promptDesc: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: Spacing.sm,
    },
    promptButton: {
      marginTop: Spacing.xl,
      paddingHorizontal: Spacing['2xl'],
      paddingVertical: Spacing.md,
      backgroundColor: theme.primary,
      borderRadius: BorderRadius.xl,
    },
    promptButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    // 日期筛选
    dateScrollContainer: {
      marginBottom: Spacing.lg,
    },
    dateScroll: {
      marginHorizontal: -Spacing.lg,
      paddingHorizontal: Spacing.lg,
    },
    dateButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      marginRight: Spacing.sm,
      minWidth: 60,
    },
    dateButtonActive: {
      backgroundColor: theme.primary,
    },
    dateButtonInactive: {
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: 'rgba(255, 107, 53, 0.3)',
    },
    dateLabel: {
      fontSize: 15,
      fontWeight: '600',
    },
    dateSubLabel: {
      fontSize: 11,
      marginTop: 2,
    },
    dateLabelActive: {
      color: '#FFFFFF',
    },
    dateLabelInactive: {
      color: theme.textSecondary,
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
    // 悬浮发布按钮
    fab: {
      position: 'absolute',
      right: Spacing.xl,
      bottom: 100,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
  });
};
