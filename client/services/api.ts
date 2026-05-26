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
 * Body 参数：nickname?: string, avatarUrl?: string, badmintonLevel?: string, cityCode?: string, school?: string
 */
export const updateUserProfile = async (data: {
  nickname?: string;
  avatarUrl?: string;
  badmintonLevel?: string;
  cityCode?: string;
  school?: string;
}): Promise<ApiResponse<void>> => {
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
 * 发布评论
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/game/comment/publish
 * Body 参数：inviteId: string, content: string, parentId?: string
 */
export const publishGameComment = async (data: {
  inviteId: number;
  content: string;
  parentId?: number;
}): Promise<ApiResponse<any>> => {
  return request<any>('/client/v1/game/comment/publish', {
    method: 'POST',
    body: JSON.stringify({
      inviteId: String(data.inviteId),
      content: data.content,
      parentId: data.parentId !== undefined ? String(data.parentId) : '0',
    }),
  });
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
 * 接口：POST /client/v1/game/invite/join
 * Body 参数：inviteId: string
 */
export const joinGame = async (inviteId: number): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/game/invite/join', {
    method: 'POST',
    body: JSON.stringify({ inviteId: String(inviteId) }),
  });
};

/**
 * 退出约球
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/game/invite/quit
 * Body 参数：inviteId: string
 */
export const quitGame = async (inviteId: number): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/game/invite/quit', {
    method: 'POST',
    body: JSON.stringify({ inviteId: String(inviteId) }),
  });
};

/**
 * 取消约球（删除约球）
 * 服务端文件：server/src/routes/client.ts
 * 接口：DELETE /client/v1/game/invite/{inviteId}
 * Path 参数：inviteId: number
 */
export const cancelGame = async (inviteId: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/game/invite/${inviteId}`, { 
    method: 'DELETE' 
  });
};

/**
 * 获取我发起的约球列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/my/game/published
 * Query 参数：status?: string, pageNum: number, pageSize: number
 */
export const getPublishedGames = async (params: {
  status?: string;
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Game>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
    ...(params.status && { status: params.status }),
  });
  return request<PageResponse<Game>>(`/client/v1/my/game/published?${query}`);
};

/**
 * 获取我加入的约球列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/my/game/joined
 * Query 参数：status?: string, pageNum: number, pageSize: number
 */
export const getJoinedGames = async (params: {
  status?: string;
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Game>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
    ...(params.status && { status: params.status }),
  });
  return request<PageResponse<Game>>(`/client/v1/my/game/joined?${query}`);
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
 * 获取我的订单列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/order/list
 * Query 参数：status?: string, pageNum: number, pageSize: number
 */
export const getMyOrders = async (params: {
  status?: string;
  pageNum: number;
  pageSize: number;
}): Promise<ApiResponse<PageResponse<Order>>> => {
  const query = new URLSearchParams({
    pageNum: String(params.pageNum),
    pageSize: String(params.pageSize),
    ...(params.status !== undefined && { status: params.status }),
  });
  return request<PageResponse<Order>>(`/client/v1/order/list?${query}`);
};

/**
 * 获取订单详情
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/order/{orderNo}
 */
export const getOrderDetail = async (orderNo: string): Promise<ApiResponse<Order>> => {
  return request<Order>(`/client/v1/order/${orderNo}`);
};

/**
 * 支付订单
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/order/pay/{orderNo}
 * Body 参数：payType: 'alipay' | 'wechat'
 */
export const payOrder = async (orderNo: string, payType: 'alipay' | 'wechat'): Promise<ApiResponse<void>> => {
  const token = await getToken();
  const url = `${BASE_URL}/client/v1/order/pay/${orderNo}`;
  
  console.log('=== 支付请求详情 ===');
  console.log('请求 URL:', url);
  console.log('订单号:', orderNo);
  console.log('支付方式:', payType);
  console.log('Token:', token ? '存在' : '不存在');
  console.log('BASE_URL:', BASE_URL);
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  try {
    console.log('开始发送支付请求...');
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ payType }),
    });
    
    console.log('响应状态码:', response.status);
    
    if (!response.ok) {
      console.error('响应失败:', response);
    }
    
    const data = await response.json();
    console.log('响应数据:', data);
    
    return data;
  } catch (error) {
    console.error('支付请求失败:', error);
    throw error;
  }
};

/**
 * 取消订单
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/v1/order/cancel/{orderNo}
 */
export const cancelOrder = async (orderNo: string): Promise<ApiResponse<void>> => {
  console.log('=== 取消订单请求 ===');
  console.log('订单号:', orderNo);
  
  const response = await request<void>(`/client/v1/order/cancel/${orderNo}`, { method: 'POST' });
  
  console.log('取消订单响应:', response);
  return response;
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
 * 接口：PUT /client/v1/notification/read/{id}
 */
export const markNotificationRead = async (id: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/notification/read/${id}`, { method: 'PUT' });
};

/**
 * 标记所有消息已读
 * 服务端文件：server/src/routes/client.ts
 * 接口：PUT /client/v1/notification/read/all
 */
export const markAllNotificationRead = async (): Promise<ApiResponse<void>> => {
  return request<void>('/client/v1/notification/read/all', { method: 'PUT' });
};

/**
 * 获取未读消息数量
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/v1/notification/unread/count
 */
export const getUnreadCount = async (): Promise<ApiResponse<{ unreadCount: number }>> => {
  return request<{ unreadCount: number }>('/client/v1/notification/unread/count');
};

/**
 * 删除消息
 * 服务端文件：server/src/routes/client.ts
 * 接口：DELETE /client/v1/notification/{id}
 */
export const deleteNotification = async (id: number): Promise<ApiResponse<void>> => {
  return request<void>(`/client/v1/notification/${id}`, { method: 'DELETE' });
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

// ==================== AI 功能 ====================

/**
 * 文本智能润色
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/AI/polish
 * Query 参数：message: string
 * 响应格式：{ originalText: string, polishedText: string }
 */
export const polishText = async (message: string): Promise<{ originalText: string; polishedText: string }> => {
  const query = new URLSearchParams({ message }).toString();
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  const response = await fetch(`${BASE_URL}/client/AI/polish?${query}`, {
    method: 'POST',
    headers,
  });
  
  const data = await response.json();
  return data;
};

/**
 * AI客服聊天
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/AI/AIservice
 * Body 参数：message: string, chatid: string
 * 响应格式：{ code: 200, message: 'success', data: { response: string } }
 */
export const aiServiceChat = async (message: string, chatid: string): Promise<{ code: number; message: string; data: { response: string } }> => {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  const response = await fetch(`${BASE_URL}/client/AI/AIservice`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message, chatid }),
  });
  
  const data = await response.json();
  return data;
};

/**
 * 获取聊天列表
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/AI/chat-list
 * 响应格式：{ code: 200, message: '操作成功', data: [{ sessionId, lastMessage, updatedAt }] }
 */
export const getChatList = async (): Promise<{ code: number; message: string; data: Array<{ sessionId: string; lastMessage: string; updatedAt: string }> }> => {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  const response = await fetch(`${BASE_URL}/client/AI/chat-list`, {
    method: 'GET',
    headers,
  });
  
  const data = await response.json();
  return data;
};

/**
 * 获取聊天历史记录
 * 服务端文件：server/src/routes/client.ts
 * 接口：GET /client/AI/chat-history/{chatid}
 * 响应格式：{ code: 200, message: '操作成功', data: [{ id, role, content, createdAt }] }
 */
export const getChatHistory = async (chatid: string): Promise<{ code: number; message: string; data: Array<{ id: number; role: string; content: string; createdAt: string }> }> => {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  const response = await fetch(`${BASE_URL}/client/AI/chat-history/${chatid}`, {
    method: 'GET',
    headers,
  });
  
  const data = await response.json();
  return data;
};

/**
 * AI搜索帖子
 * 服务端文件：server/src/routes/client.ts
 * 接口：POST /client/AI/search-posts
 * Body 参数：query: string, pageNum?: number, pageSize?: number
 * 响应格式：{ code: 200, message: '操作成功', data: { total, pageNum, pageSize, records: [Game] } }
 */
export const aiSearchPosts = async (params: {
  query: string;
  pageNum?: number;
  pageSize?: number;
}): Promise<ApiResponse<PageResponse<Game>>> => {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = token;
  }
  
  const response = await fetch(`${BASE_URL}/client/AI/search-posts`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      query: params.query,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 10,
    }),
  });
  
  const data = await response.json();
  return data;
};
