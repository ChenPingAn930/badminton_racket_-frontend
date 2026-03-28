import React, { useEffect } from 'react';
import Toast from 'react-native-toast-message';

/**
 * WebSocket 通知监听组件
 * 监听 WebSocket 服务发出的通知事件，并显示 Toast 提示
 */
export function WebSocketNotificationListener() {
  useEffect(() => {
    // 监听自定义事件
    const handleNotification = (event: any) => {
      const { title, message } = event.detail;
      
      console.log('[全局监听] 收到 WebSocket 通知:', title, message);
      
      // 显示 Toast 提示
      Toast.show({
        type: 'info',
        text1: title,
        text2: message,
        position: 'top',
        visibilityTime: 3000,
        autoHide: true,
        topOffset: 50,
      });
    };

    // 添加事件监听
    if (typeof window !== 'undefined') {
      window.addEventListener('websocket-notification', handleNotification as EventListener);
    }

    // 清理函数
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('websocket-notification', handleNotification as EventListener);
      }
    };
  }, []);

  return null; // 这个组件不渲染任何 UI
}
