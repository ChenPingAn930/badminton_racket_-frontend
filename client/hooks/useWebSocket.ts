import { useEffect, useCallback, useRef, useState } from 'react';
import { getWebSocketService, WebSocketService } from '@/services/websocket';
import { useAuth } from '@/contexts/AuthContext';
import { MessageType, WSMessage, WSConnectionState } from '@/types';

interface UseWebSocketOptions {
  onMessage?: (message: WSMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  autoConnect?: boolean; // 是否自动连接，默认 true
}

/**
 * WebSocket Hook
 * 提供 WebSocket 连接的便捷使用方式
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { token, user } = useAuth();
  const wsService = useRef<WebSocketService>(getWebSocketService());
  const [isConnectedState, setIsConnectedState] = useState(false);
  const [connectionState, setConnectionState] = useState<WSConnectionState>(WSConnectionState.DISCONNECTED);
  
  const {
    onMessage,
    onConnect,
    onDisconnect,
    autoConnect = true,
  } = options;
  
  // 处理消息
  const handleMessage = useCallback((message: WSMessage) => {
    console.log('[useWS] 收到消息:', message);
    
    // 调用外部回调
    if (onMessage) {
      onMessage(message);
    }
    
    // 这里可以根据消息类型做更多处理
    switch (message.type) {
      case MessageType.GAME_INVITE:
        console.log('[useWS] 收到约球邀请');
        break;
      case MessageType.GAME_CANCEL:
        console.log('[useWS] 收到约球取消');
        break;
      case MessageType.GAME_START:
        console.log('[useWS] 收到约球开始提醒');
        break;
      case MessageType.COMMENT_REPLY:
        console.log('[useWS] 收到评论回复');
        break;
      case MessageType.SYSTEM_NOTICE:
        console.log('[useWS] 收到系统通知');
        break;
    }
  }, [onMessage]);
  
  // 处理连接状态变化
  const handleStateChange = useCallback((state: WSConnectionState) => {
    console.log('[useWS] 连接状态变化:', state);
    
    if (state === WSConnectionState.CONNECTED) {
      setIsConnectedState(true);
      if (onConnect) {
        onConnect();
      }
    } else if (state === WSConnectionState.DISCONNECTED) {
      setIsConnectedState(false);
      if (onDisconnect) {
        onDisconnect();
      }
    }
    
    setConnectionState(state);
  }, [onConnect, onDisconnect]);
  
  // 初始化连接
  useEffect(() => {
    const service = wsService.current;
    
    console.log('[useWS] useEffect 触发，token:', !!token, 'userId:', user?.userId);
    
    // 设置认证信息
    if (token) {
      console.log('[useWS] 设置认证信息并准备连接');
      service.setAuthInfo(token);
    }
    
    // 注册回调
    const unsubscribeMessage = service.onMessage(handleMessage);
    const unsubscribeState = service.onStateChange(handleStateChange);
    
    // 自动连接（如果还没连接）
    if (autoConnect && token && user?.userId && !service.isConnected()) {
      console.log('[useWS] 手动调用 connect()');
      setTimeout(() => service.connect(), 50);
    }
    
    // 清理
    return () => {
      unsubscribeMessage();
      unsubscribeState();
      // 不在这里断开连接，让 WebSocket 保持连接状态
    };
  }, [token, user?.userId, autoConnect, handleMessage, handleStateChange]);
  
  // 发送消息
  const sendMessage = useCallback((message: WSMessage) => {
    return wsService.current.send(message);
  }, []);
  
  // 手动重连
  const reconnect = useCallback(() => {
    wsService.current.reconnect();
  }, []);
  
  // 断开连接
  const disconnect = useCallback(() => {
    wsService.current.disconnect();
  }, []);
  
  // 获取连接状态
  const getState = useCallback(() => {
    return wsService.current.getState();
  }, []);
  
  // 检查是否已连接
  const checkConnected = useCallback(() => {
    return wsService.current.isConnected();
  }, []);
  
  return {
    isConnected: isConnectedState,
    state: connectionState,
    sendMessage,
    reconnect,
    disconnect,
    checkConnected,
  };
}
