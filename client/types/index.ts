// 用户相关类型
export interface User {
  userId: number;
  phone: string;
  nickname: string;
  avatarUrl: string | null;
  badmintonLevel: number; // 1-9级
  city: string | null;
  district: string | null;
  school: string | null;
  totalMatches: number;
  winCount: number;
  winRate: number;
  balance: number;
  points: number;
}

// 登录响应
export interface LoginResponse {
  token: string;
  nickname: string;
  avatarUrl: string | null;
}

// 约球信息
export interface Game {
  id: number;
  publisherId: number;
  publisherNickname: string;
  publisherAvatarUrl: string;
  publisherLevel: number;
  title: string;
  content: string;
  gameDate: string;
  startTime: string;
  endTime: string;
  courtId: number;
  courtName: string;
  courtAddress: string;
  currentParticipants: number;
  maxParticipants: number;
  cost: number;
  minLevel: number;
  maxLevel: number | null;
  status: number; // 1:进行中 2:已满员 3:已取消 4:已完成
  coverMedia: string[];
  participants: GameParticipant[];
  comments: GameComment[];
  createTime: string;
}

// 约球参与者
export interface GameParticipant {
  userId: number;
  nickname: string;
  avatarUrl: string;
  level: number;
  joinTime: string;
}

// 约球评论
export interface GameComment {
  id: number;
  userId: number;
  nickname: string;
  avatarUrl: string;
  content: string;
  createTime: string;
  replies?: GameCommentReply[];
}

// 评论回复
export interface GameCommentReply {
  id: number;
  userId: number;
  nickname: string;
  avatarUrl: string;
  content: string;
  replyToUserId: number;
  replyToNickname: string;
  createTime: string;
}

// 场馆信息
export interface Venue {
  id: number;
  name: string;
  coverImage: string;
  address: string;
  pricePerHour: number;
  city: string;
  district: string;
  status: number;
  businessHours: { open?: string; close?: string; start?: string; end?: string } | string;
  imagesList: string[] | string | null;
  description: string;
  tags?: string[];
  rating?: number;
  courtsCount?: number;
}

// 场地信息
export interface Court {
  id: number;
  courtNumber: string;
  venueId?: number;
  venueName?: string;
  status: number;
}

// 时间段信息
export interface TimeSlot {
  startTime: string;
  endTime: string;
  status: number; // 0:可预约 1:已预约 (自己) 2:已被占用 (他人)
}

// 场地可用性响应
export interface CourtAvailability {
  courtId: number;
  courtName: string;
  bookingDate: string;
  businessHours?: {
    start: string;
    end: string;
  };
  courts: Array<{
    id: number;
    courtNumber: string;
    status: number;
    timeSlots: TimeSlot[];
  }>;
}

// 预约时间格信息（旧版，保留兼容）
export interface BookingSlot {
  courtId: number;
  courtName: string;
  timeSlot: string;
  endTime?: string;
  status: number; // 0:可预约 1:已预约 (自己) 2:已被占用 (他人)
  bookingId?: number;
  price: number;
}

// 订单信息
export interface Order {
  id: number;
  orderNo: string;
  courtId: number;
  courtName: string;
  courtNumber: string;
  courtAddress?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: number; // 0:待支付 1:已支付 2:已取消 3:已退款 4:已完成
  orderTime: string;
  payTime?: string;
  paymentMethod?: 'alipay' | 'wechat'; // 支付方式
}

// 消息通知
export interface Notification {
  id: number;
  type: number; // 1:约球相关 2:预约相关 3:系统通知
  title: string;
  content: string;
  isRead: number | boolean; // 后端返回的是 0/1，前端转换为 boolean
  createTime?: string; // 兼容旧版
  createdAt?: string; // 新版字段
  relatedId?: number;
  relatedType?: string; // 新增：关联类型
}

// API 响应通用格式
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 分页响应
export interface PageResponse<T> {
  records: T[];
  total: number;
  pageNum: number;
  pageSize: number;
  pages?: number;
}

// ==================== WebSocket 相关类型 ====================

// 消息类型枚举
export enum MessageType {
  GAME_INVITE = 'GAME_INVITE',      // 约球邀请
  GAME_CANCEL = 'GAME_CANCEL',      // 约球取消
  GAME_START = 'GAME_START',        // 约球开始提醒
  COMMENT_REPLY = 'COMMENT_REPLY',  // 评论回复
  SYSTEM_NOTICE = 'SYSTEM_NOTICE',  // 系统通知
  HEARTBEAT_ACK = 'HEARTBEAT_ACK'   // 心跳响应
}

// WebSocket 消息结构
export interface WSMessage {
  type: MessageType;
  data: any;
  timestamp: string;
  messageId: string;
}

// 心跳消息
export interface HeartbeatMessage {
  type: 'PING' | 'PONG';
  timestamp: number;
}

// WebSocket 连接状态
export enum WSConnectionState {
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  RECONNECTING = 'RECONNECTING'
}
