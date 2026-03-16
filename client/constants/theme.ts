export const Colors = {
  light: {
    // 文字颜色
    textPrimary: "#1A1A1A",
    textSecondary: "#666666",
    textMuted: "#999999",
    
    // 品牌主色 - 活力橙系
    primary: "#FF6B35", // 橙色主色
    accent: "#FF8C5A", // 橙色浅色作为辅助色
    
    // 语义色
    success: "#52C41A", // 已预约、已加入
    error: "#FF4D4F", // 错误、已占用
    warning: "#FAAD14", // 警告、即将满员
    info: "#1890FF", // 信息提示
    
    // 背景色
    backgroundRoot: "#FFF7ED", // 暖橙色调背景
    backgroundDefault: "#FFFFFF", // 卡片背景
    backgroundTertiary: "#FFF4F0", // 输入框背景、次级背景
    
    // 按钮文字
    buttonPrimaryText: "#FFFFFF",
    
    // Tab 图标
    tabIconSelected: "#FF6B35",
    
    // 边框
    border: "#E9ECEF",
    borderLight: "#F3F4F6",
    
    // 玻璃拟态扩展
    glassBackground: "rgba(255, 255, 255, 0.85)",
    glassBorder: "rgba(255, 255, 255, 0.5)",
    glassShadow: "rgba(255, 107, 53, 0.15)",
    
    // 渐变色
    gradientStart: "#FF6B35",
    gradientEnd: "#FF8C5A",
  },
  dark: {
    // 文字颜色
    textPrimary: "#FAFAF9",
    textSecondary: "#A8A29E",
    textMuted: "#6F767E",
    
    // 品牌主色 - 暗色模式下的活力橙
    primary: "#FF8C5A", // 橙色主色（暗色模式调亮）
    accent: "#FFAB76", // 橙色浅色
    
    // 语义色
    success: "#52C41A",
    error: "#FF7875",
    warning: "#FFD666",
    info: "#40A9FF",
    
    // 背景色
    backgroundRoot: "#1A1A1A", // 深色背景
    backgroundDefault: "#2A2A2A", // 卡片背景
    backgroundTertiary: "#333333", // 输入框背景
    
    // 按钮文字
    buttonPrimaryText: "#1A1A1A",
    
    // Tab 图标
    tabIconSelected: "#FF8C5A",
    
    // 边框
    border: "#3F3F46",
    borderLight: "#27272A",
    
    // 玻璃拟态扩展
    glassBackground: "rgba(42, 42, 42, 0.85)",
    glassBorder: "rgba(255, 255, 255, 0.1)",
    glassShadow: "rgba(255, 140, 90, 0.2)",
    
    // 渐变色
    gradientStart: "#FF6B35",
    gradientEnd: "#FF8C5A",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  "6xl": 64,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 28,
  "4xl": 32,
  full: 9999,
};

export const Typography = {
  display: {
    fontSize: 112,
    lineHeight: 112,
    fontWeight: "200" as const,
    letterSpacing: -4,
  },
  displayLarge: {
    fontSize: 112,
    lineHeight: 112,
    fontWeight: "200" as const,
    letterSpacing: -2,
  },
  displayMedium: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: "200" as const,
  },
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  bodyMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  smallMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  captionMedium: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500" as const,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500" as const,
    letterSpacing: 2,
    textTransform: "uppercase" as const,
  },
  labelSmall: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500" as const,
    letterSpacing: 1,
    textTransform: "uppercase" as const,
  },
  labelTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700" as const,
    letterSpacing: 2,
    textTransform: "uppercase" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  stat: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "600" as const,
  },
  tiny: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "400" as const,
  },
  navLabel: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "500" as const,
  },
};

export type Theme = typeof Colors.light;

// 中羽等级颜色映射
export const getLevelColor = (level: number): string => {
  if (level >= 1 && level <= 3) return "#52C41A"; // 新手 - 绿色
  if (level >= 4 && level <= 6) return "#1890FF"; // 中级 - 蓝色
  if (level >= 7 && level <= 9) return "#FF6B35"; // 高手 - 橙色
  return "#999999"; // 默认
};

// 状态颜色映射
export const getStatusColor = (status: number): string => {
  switch (status) {
    case 1: return "#1890FF"; // 进行中
    case 2: return "#52C41A"; // 已满员
    case 3: return "#FF4D4F"; // 已取消
    case 4: return "#999999"; // 已完成
    default: return "#999999";
  }
};

// 状态文本映射
export const getStatusText = (status: number): string => {
  switch (status) {
    case 1: return "进行中";
    case 2: return "已满员";
    case 3: return "已取消";
    case 4: return "已完成";
    default: return "未知";
  }
};
