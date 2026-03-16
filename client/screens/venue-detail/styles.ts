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
    // 封面图
    coverImage: {
      width: '100%',
      height: 220,
    },
    // 信息区域
    infoSection: {
      paddingHorizontal: Spacing.lg,
      marginTop: -30,
    },
    venueCard: {
      marginBottom: Spacing.lg,
    },
    name: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: Spacing.sm,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    rating: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.primary,
      marginRight: Spacing.md,
    },
    tagContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    tag: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: 4,
      backgroundColor: `${theme.primary}15`,
      borderRadius: BorderRadius.sm,
      marginRight: Spacing.xs,
      marginBottom: Spacing.xs,
    },
    tagText: {
      fontSize: 12,
      color: theme.primary,
    },
    // 信息行
    infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    infoRowLast: {
      borderBottomWidth: 0,
    },
    infoIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: `${theme.primary}15`,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: Spacing.md,
    },
    infoContent: {
      flex: 1,
    },
    infoLabel: {
      fontSize: 12,
      color: theme.textMuted,
      marginBottom: 2,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.textPrimary,
    },
    // 图册
    gallerySection: {
      paddingHorizontal: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: Spacing.md,
    },
    galleryScroll: {
      marginHorizontal: -Spacing.lg,
      paddingHorizontal: Spacing.lg,
    },
    galleryImage: {
      width: 140,
      height: 100,
      borderRadius: BorderRadius.lg,
      marginRight: Spacing.md,
    },
    // 底部按钮
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    priceInfo: {
      flex: 1,
    },
    priceLabel: {
      fontSize: 12,
      color: theme.textMuted,
    },
    price: {
      fontSize: 22,
      fontWeight: '700',
      color: theme.primary,
    },
    bookButton: {
      minWidth: 140,
    },
  });
};
