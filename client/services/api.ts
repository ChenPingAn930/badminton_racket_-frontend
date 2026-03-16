import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createFormDataFile } from '@/utils';
import type { ApiResponse, LoginResponse, User, Game, Venue, Order, Notification, PageResponse, Court, BookingSlot } from '@/types';

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || '';

// 获取存储的 Token
const getToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('token');
  } catch {
    return null;
  }
};

// 保存 Token
export const saveToken = async (token: string): Promise<void> => {
  await AsyncStorage.setItem('token', token);
};

// 清除 Token
export const clearToken = async (): Promise<void> => {
  await AsyncStorage.removeItem('token');
};

// 通用请求方法
const request = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  const data = await response.json();
  return data;
};

// ==================== 用户认证 ====================

/**
 * 登录
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/user/login
 * Body 参数：phone: string, password: string
 */
export const login = async (phone: string, password: string): Promise<ApiResponse<LoginResponse>> => {
  return request<LoginResponse>('/client/v1/user/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
};

/**
 * 注册
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/user/register
 * Body 参数：phone: string, password: string
 */
export const register = async (phone: string, password: string): Promise<ApiResponse<LoginResponse>> => {
  return request<LoginResponse>('/client/v1/user/register', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
};

// ==================== 用户信息 ====================

/**
 * 获取个人信息
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/user/profile
 */
export const getUserProfile = async (): Promise<ApiResponse<User>> => {
  return request<User>('/client/v1/user/profile');
};

/**
 * 更新个人信息
 * 服务端文件：server/src/routes/client.ts
 * 接口：PUT /client/v1/user/profile
 * Body 参数：nickname?: string, avatarUrl?: string, badmintonLevel?: number, city?: string, district?: string, school?: string
 */
export const updateUserProfile = async (data: Partial<User>): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/user/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};

// ==================== 约球模块 ====================

/**
 * 获取约球列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/game/invite/list
 * Query 参数：pageNum: number, pageSize: number, startDate?: string (yyyy-mm-dd), minLevel?: number, maxLevel?: number, city?: string
 */
export const getGameList = async (params: {
  pageNum: number;
  pageSize: number;
  startDate?: string;
  minLevel?: number;
  maxLevel?: number;
  city?: string;
}): Promise<ApiResponse<PageResponse<Game>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
    ...(params.startDate && { startDate: params.startDate }),
    ...(params.minLevel && { minLevel: String(params.minLevel) }),
    ...(params.maxLevel && { maxLevel: String(params.maxLevel) }),
    ...(params.city && { city: params.city }),
  });
  return request<PageResponse<Game>>(`/client/v1/game/invite/list?${query}`);
};

/**
 * 获取约球详情
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/game/invite/{inviteId}
 */
export const getGameDetail = async (id: number): Promise<ApiResponse<Game>> => {
  return request<Game>(`/client/v1/game/invite/${id}`);
};

/**
 * 获取约球评论列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/game/comment/list/{inviteId}
 * Query 参数：pageNum: number, pageSize: number
 */
export const getGameCommentList = async (params: {
  inviteId: number;
  pageNum?: number;
  pageSize?: number;
}): Promise<ApiResponse<PageResponse<any>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum ?? 1),
    pageSize: String(params.pageSize ?? 20),
  });
  return request<PageResponse<any>>(`/client/v1/game/comment/list/${params.inviteId}?${query}`);
};

/**
 * 发布约球
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/game/invite/publish
 * Body 参数：title: string, content: string, gameDate: string, startTime: string, endTime: string, courtId: number, maxParticipants: number, cost: number, minLevel: number, maxLevel?: number, coverMedia?: string[]
 */
export const createGame = async (data: {
  title: string;
  content: string;
  gameDate: string;
  startTime: string;
  endTime: string;
  courtId: number;
  maxParticipants: number;
  cost: number;
  minLevel: number;
  maxLevel?: number;
  coverMedia?: string[];
}): Promise<ApiResponse<number>> => {
  return request<number>('/client/v1/game/invite/publish', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

/**
 * 加入约球
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/game/:id/join
 */
export const joinGame = async (id: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/game/${id}/join`, { method: 'POST' });
};

/**
 * 退出约球
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/game/:id/quit
 */
export const quitGame = async (id: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/game/${id}/quit`, { method: 'POST' });
};

/**
 * 取消约球
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/game/:id/cancel
 */
export const cancelGame = async (id: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/game/${id}/cancel`, { method: 'POST' });
};

/**
 * 获取我的约球列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/game/my
 * Query 参数：type: string ('publish' | 'join'), pageNum: number, pageSize: number
 */
export const getMyGames = async (params: {
  type: 'publish' | 'join';
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Game>>> => {
  const query = new URLSearchParams({
    type: params.type,
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
  });
  return request<PageResponse<Game>>(`/client/v1/game/my?${query}`);
};

// ==================== 场馆模块 ====================

/**
 * 获取场馆列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/court/list
 * Query 参数：pageNum: number, pageSize: number, city?: string, district?: string, keyword?: string
 */
export const getVenueList = async (params: {
  pageNum: number;
  pageSize: number;
  city?: string;
  district?: string;
  keyword?: string;
}): Promise<ApiResponse<PageResponse<Venue>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
    ...(params.city && { city: params.city }),
    ...(params.district && { district: params.district }),
    ...(params.keyword && { keyword: params.keyword }),
  });
  return request<PageResponse<Venue>>(`/client/v1/court/list?${query}`);
};

/**
 * 获取场馆详情
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/court/:id
 */
export const getVenueDetail = async (id: number): Promise<ApiResponse<Venue>> => {
  return request<Venue>(`/client/v1/court/${id}`);
};

/**
 * 获取场馆下的场地列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/court/:id/courts
 */
export const getCourtsByVenue = async (venueId: number): Promise<ApiResponse<any[]>> => {
  return request<any[]>(`/client/v1/court/${venueId}/courts`);
};

/**
 * 获取预约时间表（场地可用性）
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/court/:id/availability
 * Query 参数：bookingDate: string (YYYY-MM-DD)
 */
export const getBookingSchedule = async (venueId: number, date: string): Promise<ApiResponse<any>> => {
  return request<any>(`/client/v1/court/${venueId}/availability?bookingDate=${date}`);
};

// ==================== 订单模块 ====================

/**
 * 创建订单
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/order/create
 * Body 参数：courtId: number, courtCourtId: number, bookingDate: string, startTime: string, endTime: string
 */
export const createOrder = async (data: {
  courtId: number;
  courtCourtId: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
}): Promise<ApiResponse<{ orderNo: string; totalPrice: number; payTimeout: string }>> => {
  return request<{ orderNo: string; totalPrice: number; payTimeout: string }>('/client/v1/order/create', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

/**
 * 获取订单列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/order/list
 * Query 参数：status?: number, pageNum: number, pageSize: number
 */
export const getOrderList = async (params: {
  status?: number;
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Order>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
    ...(params.status !== undefined && { status: String(params.status) }),
  });
  return request<PageResponse<Order>>(`/client/v1/order/list?${query}`);
};

/**
 * 获取我的订单列表（预约记录）
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/order/my
 * Query 参数：pageNum: number, pageSize: number
 */
export const getMyOrders = async (params: {
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Order>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
  });
  return request<PageResponse<Order>>(`/client/v1/order/my?${query}`);
};

/**
 * 支付订单
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/order/pay/{orderNo}
 */
export const payOrder = async (orderNo: string): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/order/pay/${orderNo}`, { method: 'POST' });
};

/**
 * 取消订单
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/order/cancel/{orderNo}
 */
export const cancelOrder = async (orderNo: string): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/order/cancel/${orderNo}`, { method: 'POST' });
};

// ==================== 消息通知 ====================

/**
 * 获取消息列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/notification/list
 * Query 参数：pageNum: number, pageSize: number
 */
export const getNotifications = async (params: {
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Notification>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
  });
  return request<PageResponse<Notification>>(`/client/v1/notification/list?${query}`);
};

/**
 * 获取消息列表（别名）
 */
export const getNotificationList = getNotifications;

/**
 * 标记消息已读
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/notification/:id/read
 */
export const markNotificationRead = async (id: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/notification/${id}/read`, { method: 'POST' });
};

/**
 * 标记所有消息已读
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/notification/read-all
 */
export const markAllNotificationRead = async (): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/notification/read-all', { method: 'POST' });
};

/**
 * 获取未读消息数量
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/notification/unread-count
 */
export const getUnreadCount = async (): Promise<ApiResponse<number>> => {
  return request<number>('/client/v1/notification/unread-count');
};

// ==================== 文件上传 ====================

/**
 * 单文件上传
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/file/upload
 * Form Data 参数：file
 */
export const uploadFile = async (file: {
  uri: string;
  fileName: string;
  mimeType: string;
}): Promise<ApiResponse<{ url: string; name: string; success: boolean }>> => {
  const token = await getToken();
  
  const formData = new FormData();
  
  // 处理不同平台的文件
  const fileData = await createFormDataFile(file.uri, file.fileName, file.mimeType);
  formData.append('file', fileData as any);
  
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = token;
  }
  
  // 浏览器环境下不要设置 Content-Type，让浏览器自动添加 boundary
  if (Platform.OS !== 'web') {
    headers['Content-Type'] = 'multipart/form-data';
  }
  
  const response = await fetch(`${BASE_URL}/client/v1/file/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });
  
  const data = await response.json();
  return data;
};

/**
 * 多文件上传
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/file/uploads
 * Form Data 参数：files
 */
export const uploadFiles = async (files: Array<{
  uri: string;
  fileName: string;
  mimeType: string;
}>): Promise<ApiResponse<Array<{ url: string; name: string; success: boolean }> | { url: string; name: string; success: boolean }>> => {
  const token = await getToken();
  
  const formData = new FormData();
  
  // 添加所有文件
  for (const file of files) {
    const fileData = await createFormDataFile(file.uri, file.fileName, file.mimeType);
    formData.append('files', fileData as any);
  }
  
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = token;
  }
  
  // 浏览器环境下不要设置 Content-Type，让浏览器自动添加 boundary
  if (Platform.OS !== 'web') {
    headers['Content-Type'] = 'multipart/form-data';
  }
  
  const response = await fetch(`${BASE_URL}/client/v1/file/uploads`, {
    method: 'POST',
    headers,
    body: formData,
  });
  
  const data = await response.json();
  return data;
};

// ==================== 账号安全 ====================

/**
 * 修改密码
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/user/change-password
 * Body 参数：oldPassword: string, newPassword: string
 */
export const changePassword = async (oldPassword: string, newPassword: string): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/user/change-password', {
    method: 'POST',
    body: JSON.stringify({ oldPassword, newPassword }),
  });
};

/**
 * 退出登录
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/user/logout
 */
export const logout = async (): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/user/logout', { method: 'POST' });
};
