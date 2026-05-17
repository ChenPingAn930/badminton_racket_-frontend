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
      paddingBottom: Spacing['4xl'],
    },
    section: {
      marginBottom: Spacing.xl,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.md,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Spacing.md,
    },
    polishButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.sm,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.md,
      backgroundColor: `${theme.primary}10`,
    },
    polishButtonText: {
      fontSize: 12,
      fontWeight: '500',
      color: theme.primary,
      marginLeft: Spacing.xs,
    },
    polishButtonTextDisabled: {
      color: theme.textMuted,
    },
    input: {
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      fontSize: 15,
      color: theme.textPrimary,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    textarea: {
      height: 100,
      textAlignVertical: 'top',
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    inputIcon: {
      marginRight: Spacing.sm,
    },
    inputInner: {
      flex: 1,
      paddingVertical: Spacing.lg,
      fontSize: 15,
      color: theme.textPrimary,
    },
    pickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    pickerText: {
      flex: 1,
      fontSize: 15,
      color: theme.textPrimary,
    },
    pickerPlaceholder: {
      color: theme.textMuted,
    },
    row: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    halfInput: {
      flex: 1,
    },
    submitButton: {
      marginTop: Spacing['2xl'],
    },
    // 场馆选择 Modal 样式
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.backgroundRoot,
      borderTopLeftRadius: BorderRadius.xl,
      borderTopRightRadius: BorderRadius.xl,
      maxHeight: '80%',
      paddingBottom: Spacing.xl,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderLight,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    venueItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderLight,
    },
    venueItemSelected: {
      backgroundColor: `${theme.primary}10`,
    },
    venueInfo: {
      flex: 1,
      marginRight: Spacing.md,
    },
    venueName: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
      marginBottom: Spacing.xs,
    },
    venueAddress: {
      fontSize: 13,
      color: theme.textMuted,
    },
    venuePrice: {
      alignItems: 'flex-end',
    },
    priceText: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.primary,
      marginBottom: Spacing.xs,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Spacing['4xl'],
    },
    // 媒体选择样式
    mediaPickerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.5)',
      borderStyle: 'dashed',
    },
    mediaPickerText: {
      flex: 1,
      fontSize: 15,
      color: theme.primary,
      marginLeft: Spacing.md,
    },
    mediaPickerTextDisabled: {
      color: theme.textMuted,
    },
    mediaCountText: {
      fontSize: 13,
      color: theme.textMuted,
      fontWeight: '500',
    },
    mediaPreviewContainer: {
      marginTop: Spacing.md,
      marginHorizontal: -Spacing.lg,
    },
    mediaItemWrapper: {
      position: 'relative',
      marginLeft: Spacing.lg,
      marginRight: Spacing.md,
    },
    mediaPreview: {
      width: 120,
      height: 120,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
    },
    videoIndicator: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      borderRadius: BorderRadius.md,
    },
    removeMediaButton: {
      position: 'absolute',
      top: 4,
      right: 4,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    // AI 润色弹窗样式
    polishModal: {
      margin: Spacing.xl,
      padding: Spacing.xl,
      maxWidth: 500,
      width: '90%',
      alignSelf: 'center',
    },
    polishContent: {
      marginVertical: Spacing.lg,
      backgroundColor: `${theme.primary}08`,
      borderRadius: BorderRadius.md,
      padding: Spacing.md,
    },
    polishLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.sm,
    },
    polishText: {
      fontSize: 15,
      lineHeight: 22,
      color: theme.textPrimary,
    },
    modalFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: Spacing.md,
      marginTop: Spacing.md,
    },
    cancelButton: {
      flex: 1,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: theme.borderLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButtonText: {
      fontSize: 15,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    confirmButton: {
      flex: 1,
    },
  });
};
