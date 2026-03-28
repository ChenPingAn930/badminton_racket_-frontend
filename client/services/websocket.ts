import { MessageType, WSMessage, HeartbeatMessage, WSConnectionState } from '@/types';

// WebSocket 配置
interface WebSocketConfig {
  baseUrl: string;
  heartbeatInterval?: number; // 心跳间隔（毫秒），默认 30 秒
  heartbeatTimeout?: number;  // 心跳超时时间（毫秒），默认 90 秒
  maxReconnectDelay?: number; // 最大重连间隔（毫秒），默认 30 秒
}

// 消息回调类型
type MessageCallback = (message: WSMessage) => void;

/**
 * WebSocket 服务类
 * 提供长连接、心跳机制、自动重连等功能
 */
export class WebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private token: string | null = null;
  
  // 心跳相关
  private heartbeatTimer: any = null;
  private heartbeatTimeoutTimer: any = null;
  private readonly heartbeatInterval: number;
  private readonly heartbeatTimeout: number;
  
  // 重连相关
  private reconnectAttempts = 0;
  private reconnectTimer: any = null;
  private readonly maxReconnectDelay: number;
  
  // 连接状态
  private state: WSConnectionState = WSConnectionState.DISCONNECTED;
  private stateListeners: ((state: WSConnectionState) => void)[] = [];
  
  // 消息回调
  private messageCallbacks: MessageCallback[] = [];
  
  // 消息去重（避免重复提示）
  private recentMessages = new Set<string>();
  private readonly MESSAGE_CACHE_DURATION = 5000; // 5 秒内不重复提示
  
  constructor(config: WebSocketConfig) {
    this.config = config;
    this.heartbeatInterval = config.heartbeatInterval || 30000;   // 30 秒
    this.heartbeatTimeout = config.heartbeatTimeout || 120000;   // 120 秒（给浏览器后台延迟留余量）
    this.maxReconnectDelay = config.maxReconnectDelay || 30000;  // 30 秒
  }
  
  /**
   * 设置用户认证信息
   */
  setAuthInfo(token: string | null) {
    const oldToken = this.token;
    this.token = token;
    
    // 如果有 token，且当前没有连接，则建立连接
    if (token && !this.isConnected()) {
      console.log('[WS] 设置认证信息，准备连接');
      setTimeout(() => this.connect(), 100);
    }
    // 如果 token 变化，重新连接
    else if (oldToken !== token && token && this.isConnected()) {
      console.log('[WS] Token 变化，重新连接');
      this.reconnect();
    }
    // 如果 token 被清除，断开连接
    else if (!token && this.isConnected()) {
      console.log('[WS] Token 被清除，断开连接');
      this.disconnect();
    }
  }
  
  /**
   * 连接 WebSocket
   */
  connect() {
    if (!this.token) {
      console.log('[WS] 未登录，跳过连接');
      return;
    }
    
    if (this.ws) {
      console.log('[WS] 已有连接，跳过');
      return;
    }
    
    this.updateState(WSConnectionState.CONNECTING);
    
    // 去掉 'Bearer ' 前缀，只保留 JWT token
    const cleanToken = this.token.replace(/^Bearer\s+/i, '');
    const wsUrl = `${this.config.baseUrl}/websocket?token=${encodeURIComponent(cleanToken)}`;
    console.log('[WS] 开始连接:', wsUrl);
    
    try {
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('[WS] 连接成功');
        this.updateState(WSConnectionState.CONNECTED);
        this.reconnectAttempts = 0;
        this.startHeartbeat();
      };
      
      this.ws.onclose = (event) => {
        console.log('[WS] 连接关闭:', event.code, event.reason);
        this.updateState(WSConnectionState.DISCONNECTED);
        this.stopHeartbeat();
        this.ws = null;
        
        // 如果不是正常关闭，尝试重连
        if (event.code !== 1000) {
          this.scheduleReconnect();
        }
      };
      
      this.ws.onerror = (error) => {
        console.error('[WS] 连接错误:', error);
      };
      
      this.ws.onmessage = (event) => {
        this.handleMessage(event.data);
      };
      
    } catch (error) {
      console.error('[WS] 创建连接失败:', error);
      this.updateState(WSConnectionState.DISCONNECTED);
      this.scheduleReconnect();
    }
  }
  
  /**
   * 处理接收到的消息
   */
  private handleMessage(data: string) {
    console.log('[WS] 收到消息:', data);
    
    // 检查是否是心跳响应
    if (data === 'heartbeat_ack' || data.toLowerCase().includes('heartbeat')) {
      this.handleHeartbeatAck();
      return;
    }
    
    try {
      // 尝试解析 JSON 格式的业务消息
      const message: WSMessage = JSON.parse(data);
      
      console.log('[WS] 解析后的消息对象:', message);
      
      // 通知所有回调
      this.messageCallbacks.forEach(callback => {
        try {
          callback(message);
        } catch (error) {
          console.error('[WS] 消息回调执行失败:', error);
        }
      });
      
      // 根据消息类型显示 Toast 提示
      this.showNotificationForMessage(message);
      
    } catch (error) {
      // JSON 解析失败，可能是纯文本消息，需要兼容处理
      console.log('[WS] 检测到非 JSON 格式消息，进行兼容处理');
      
      // 创建标准消息格式
      const textMessage: WSMessage = {
        type: MessageType.SYSTEM_NOTICE,
        data: {
          content: data,
          title: '新消息提醒',
        },
        timestamp: new Date().toISOString(),
        messageId: `text_${Date.now()}`,
      };
      
      // 通知所有回调
      this.messageCallbacks.forEach(callback => {
        try {
          callback(textMessage);
        } catch (error) {
          console.error('[WS] 消息回调执行失败:', error);
        }
      });
      
      // 显示系统通知弹窗（直接使用原始数据作为内容）
      this.showSystemNotification(data, '🏸 新消息');
    }
  }
  
  /**
   * 发送心跳
   */
  private sendHeartbeat() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return;
    }
    
    try {
      this.ws.send('heartbeat');
      console.log('[WS] 发送心跳');
      
      // 启动超时计时器
      this.heartbeatTimeoutTimer = setTimeout(() => {
        console.warn('[WS] 心跳超时，断开连接');
        this.disconnect();
      }, this.heartbeatTimeout);
      
    } catch (error) {
      console.error('[WS] 发送心跳失败:', error);
    }
  }
  
  /**
   * 处理心跳响应
   */
  private handleHeartbeatAck() {
    // 清除超时计时器
    if (this.heartbeatTimeoutTimer) {
      clearTimeout(this.heartbeatTimeoutTimer);
      this.heartbeatTimeoutTimer = null;
    }
    console.log('[WS] 收到心跳响应');
  }
  
  /**
   * 启动心跳机制
   */
  private startHeartbeat() {
    this.stopHeartbeat();
    
    // 定期发送心跳
    this.heartbeatTimer = setInterval(() => {
      this.sendHeartbeat();
    }, this.heartbeatInterval);
  }
  
  /**
   * 停止心跳
   */
  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
      // console.log('[WS] 停止心跳计时器');
    }
    if (this.heartbeatTimeoutTimer) {
      clearTimeout(this.heartbeatTimeoutTimer);
      this.heartbeatTimeoutTimer = null;
      // console.log('[WS] 清除心跳超时计时器');
    }
  }
  
  /**
   * 安排重连
   */
  private scheduleReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    
    // 退避算法：1s, 2s, 4s, 8s, 16s, 30s (max)
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), this.maxReconnectDelay);
    
    console.log(`[WS] 准备重连，延迟：${delay}ms，尝试次数：${this.reconnectAttempts}`);
    
    this.reconnectTimer = setTimeout(() => {
      this.reconnectAttempts++;
      this.updateState(WSConnectionState.RECONNECTING);
      this.connect();
    }, delay);
  }
  
  /**
   * 手动重连
   */
  reconnect() {
    this.disconnect();
    this.reconnectAttempts = 0;
    setTimeout(() => this.connect(), 1000);
  }
  
  /**
   * 断开连接
   */
  disconnect() {
    // console.log('[WS] 断开连接，停止心跳和重连');
    this.stopHeartbeat();
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
      // console.log('[WS] 清除重连计时器');
    }
    
    if (this.ws) {
      this.ws.close(1000, '用户主动断开');
      // console.log('[WS] 关闭 WebSocket 连接');
      this.ws = null;
    }
    
    this.updateState(WSConnectionState.DISCONNECTED);
    // console.log('[WS] 断开连接完成');
  }
  
  /**
   * 发送消息
   */
  send(message: WSMessage) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('[WS] 连接未建立，无法发送消息');
      return false;
    }
    
    try {
      this.ws.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('[WS] 发送消息失败:', error);
      return false;
    }
  }
  
  /**
   * 根据消息类型显示通知
   */
  private showNotificationForMessage(message: WSMessage) {
    // 心跳响应不显示通知
    if (message.type === MessageType.HEARTBEAT_ACK) {
      return;
    }
    
    console.log('[WS] showNotificationForMessage 收到消息:', message);
    
    let title = '新消息';
    let content = '';
    
    switch (message.type) {
      case MessageType.GAME_INVITE:
        title = '🏸 约球邀请';
        content = message.data?.title || '您有新的约球邀请';
        break;
      case MessageType.GAME_CANCEL:
        title = '⚠️ 约球取消';
        content = message.data?.reason || '您参与的约球已被取消';
        break;
      case MessageType.GAME_START:
        title = '⏰ 比赛提醒';
        content = message.data?.content || '比赛即将开始';
        break;
      case MessageType.COMMENT_REPLY:
        title = '💬 评论回复';
        content = message.data?.content || '您收到了新的评论回复';
        break;
      case MessageType.SYSTEM_NOTICE:
        // 优先使用 content 字段，如果没有则使用 title 或其他字段
        title = '📢 系统通知';
        content = message.data?.content || message.data?.message || message.data?.title || '系统消息';
        break;
      default:
        title = '🏸 新消息';
        // 详细记录 message.data 的内容，帮助调试
        console.log('[WS] default 分支，message.data:', message.data);
        
        // 尝试多个可能的字段，确保 content 不为空
        content = message.data?.content || message.data?.message || message.data?.body || message.data?.title || '';
        
        // 如果 data 为空或所有字段都为空，使用 message 的其他信息
        if (!content && message.data) {
          content = JSON.stringify(message.data);
        }
        
        // 如果还是没有内容，但 message 有其他字段，尝试使用
        if (!content) {
          // 检查是否是纯字符串消息（某些后端可能直接发送字符串）
          if (typeof message === 'string') {
            content = message;
          } else {
            content = '您收到一条新消息';
          }
        }
        
        console.log('[WS] default 分支处理后的 content:', content);
    }
    
    console.log('[WS] showNotificationForMessage 准备触发通知:', { title, content });
    
    // 触发通知事件
    this.showSystemNotification(content, title);
  }
  
  /**
   * 显示系统通知弹窗（使用全局事件，由 UI 层展示 Toast）
   */
  private showSystemNotification(content: any, title?: string) {
    try {
      // 确保 content 是字符串，如果为 null/undefined 则使用默认值
      const contentStr = content ? String(content) : '您收到一条新消息';
      
      console.log('[WS] showSystemNotification 收到内容:', { content, contentStr, title });
      
      // 生成消息 ID 用于去重
      const messageId = `notif_${Date.now()}_${contentStr.substring(0, 20)}`;
      
      // 检查是否是重复消息（5 秒内）
      if (this.recentMessages.has(messageId)) {
        console.log('[WS] 跳过重复消息通知');
        return;
      }
      
      // 添加到缓存
      this.recentMessages.add(messageId);
      setTimeout(() => {
        this.recentMessages.delete(messageId);
      }, this.MESSAGE_CACHE_DURATION);
      
      // 触发自定义事件，由 UI 层监听并显示 Toast
      if (typeof window !== 'undefined') {
        const event = new CustomEvent('websocket-notification', {
          detail: {
            title: title || '🏸 新消息',
            message: contentStr,
            timestamp: Date.now(),
          },
        });
        window.dispatchEvent(event);
      }
      
      console.log('[WS] 已触发通知事件');
    } catch (error) {
      console.error('[WS] 触发通知事件失败:', error);
    }
  }
  
  /**
   * 标记消息已读（业务方法）
   */
  markMessageRead(messageId: string) {
    return this.send({
      type: MessageType.SYSTEM_NOTICE,
      data: { action: 'READ', messageId },
      timestamp: new Date().toISOString(),
      messageId: `read_${messageId}_${Date.now()}`,
    });
  }
  
  /**
   * 获取未读消息数（通过 HTTP API，WebSocket 只负责推送）
   * 这个方法只是占位，实际实现在 api.ts 中
   */
  getUnreadCount(): Promise<number> {
    throw new Error('请通过 HTTP API 获取未读消息数');
  }
  
  /**
   * 注册消息回调
   */
  onMessage(callback: MessageCallback) {
    this.messageCallbacks.push(callback);
    
    // 返回取消订阅函数
    return () => {
      const index = this.messageCallbacks.indexOf(callback);
      if (index > -1) {
        this.messageCallbacks.splice(index, 1);
      }
    };
  }
  
  /**
   * 注册连接状态变化回调
   */
  onStateChange(callback: (state: WSConnectionState) => void) {
    this.stateListeners.push(callback);
    
    // 立即通知当前状态
    callback(this.state);
    
    // 返回取消订阅函数
    return () => {
      const index = this.stateListeners.indexOf(callback);
      if (index > -1) {
        this.stateListeners.splice(index, 1);
      }
    };
  }
  
  /**
   * 更新连接状态
   */
  private updateState(newState: WSConnectionState) {
    this.state = newState;
    console.log(`[WS] 状态变更：${newState}`);
    
    this.stateListeners.forEach(listener => {
      try {
        listener(newState);
      } catch (error) {
        console.error('[WS] 状态监听器执行失败:', error);
      }
    });
  }
  
  /**
   * 获取当前连接状态
   */
  getState(): WSConnectionState {
    return this.state;
  }
  
  /**
   * 是否已连接
   */
  isConnected(): boolean {
    return this.state === WSConnectionState.CONNECTED;
  }
}

// 创建单例
let wsInstance: WebSocketService | null = null;

export function getWebSocketService(): WebSocketService {
  if (!wsInstance) {
    const baseUrl = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || '';
    // 将 http:// 或 https:// 替换为 ws:// 或 wss://
    const wsBaseUrl = baseUrl.replace(/^http(s?):\/\//, 'ws$1://');
    
    wsInstance = new WebSocketService({
      baseUrl: wsBaseUrl || 'ws://localhost:8081',
      heartbeatInterval: 30000,  // 30 秒
      heartbeatTimeout: 90000,   // 90 秒
      maxReconnectDelay: 30000,  // 30 秒
    });
  }
  return wsInstance;
}

// 全局调试方法（仅在开发环境）
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).__WS_DEBUG__ = () => {
    const ws = getWebSocketService();
    console.log('=== WebSocket 全局调试 ===');
    console.log('Token:', ws.token);
    //console.log('UserId:', ws.userId);
    console.log('状态:', ws.getState());
    console.log('是否已连接:', ws.isConnected());
    console.log('配置:', ws.config);
    console.log('WebSocket 实例:', ws.ws ? '存在' : '不存在');
    console.log('\n调用 ws.connect() 开始连接...');
    ws.connect();
    return ws;
  };
  
  console.log('[WS] 全局调试方法已注入，在控制台输入 __WS_DEBUG__() 进行调试');
}
