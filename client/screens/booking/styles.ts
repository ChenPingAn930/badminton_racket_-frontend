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
    // 日期选择
    dateSection: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
    },
    dateScroll: {
      marginHorizontal: -Spacing.lg,
      paddingHorizontal: Spacing.lg,
    },
    dateItem: {
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      marginRight: Spacing.sm,
      minWidth: 60,
    },
    dateItemActive: {
      backgroundColor: theme.primary,
    },
    dateItemInactive: {
      backgroundColor: 'rgba(255, 255, 255, 0.6)',
    },
    dateWeekday: {
      fontSize: 12,
      marginBottom: 2,
    },
    dateWeekdayActive: {
      color: '#FFFFFF',
    },
    dateWeekdayInactive: {
      color: theme.textMuted,
    },
    dateDay: {
      fontSize: 18,
      fontWeight: '600',
    },
    dateDayActive: {
      color: '#FFFFFF',
    },
    dateDayInactive: {
      color: theme.textPrimary,
    },
    // 时间表
    scheduleSection: {
      paddingHorizontal: Spacing.lg,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.md,
    },
    scheduleHeader: {
      flexDirection: 'row',
      marginBottom: Spacing.md,
      minWidth: 600, // 确保表头有足够宽度
    },
    courtHeader: {
      width: 70, // 稍微减小场地宽度
      alignItems: 'center',
      paddingVertical: Spacing.sm,
    },
    courtHeaderText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    timeHeader: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: Spacing.sm,
    },
    timeHeaderText: {
      fontSize: 10,
      color: theme.textMuted,
    },
    scheduleRow: {
      flexDirection: 'row',
      marginBottom: 1,
    },
    timeLabel: {
      width: 70, // 时间列宽度与场地列一致
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Spacing.md,
    },
    timeLabelText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    slotContainer: {
      flexDirection: 'row',
    },
    slot: {
      width: 70, // 固定宽度而不是 flex: 1
      height: 44,
      marginHorizontal: 1,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    slotAvailable: {
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: theme.primary,
    },
    slotSelected: {
      backgroundColor: theme.primary,
    },
    slotOccupiedByOther: {
      backgroundColor: 'rgba(255, 77, 79, 0.2)', // 他人预约 - 浅红色
      borderWidth: 1,
      borderColor: theme.error,
    },
    slotBookedBySelf: {
      backgroundColor: 'rgba(76, 201, 118, 0.2)', // 自己预约 - 浅绿色
      borderWidth: 1,
      borderColor: '#4CC976',
    },
    slotText: {
      fontSize: 10,
      fontWeight: '500',
    },
    slotTextAvailable: {
      color: theme.primary,
    },
    slotTextSelected: {
      color: '#FFFFFF',
    },
    slotTextOccupiedByOther: {
      color: theme.error, // 他人预约 - 红色文字
    },
    slotTextBookedBySelf: {
      color: '#4CC976', // 自己预约 - 绿色文字
    },
    // 图例
    legend: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: Spacing.md,
      marginBottom: Spacing.lg,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: Spacing.md,
    },
    legendDot: {
      width: 12,
      height: 12,
      borderRadius: 2,
      marginRight: Spacing.xs,
    },
    legendText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    // 底部
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    selectedInfo: {
      marginBottom: Spacing.md,
    },
    selectedText: {
      fontSize: 14,
      color: theme.textPrimary,
    },
  });
};
