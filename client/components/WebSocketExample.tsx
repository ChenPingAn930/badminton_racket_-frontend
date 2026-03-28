/**
 * WebSocket 使用示例
 * 
 * 这个文件展示了如何在项目中使用 WebSocket
 * 实际使用时请根据需要复制相关代码到你的组件中
 */

import React, { useEffect } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import { MessageType, WSMessage } from '@/types';
import { View, Text, Button } from 'react-native';

// ==================== 示例 1: 基础用法 ====================
export function WebSocketExample1() {
  const { isConnected, sendMessage, reconnect, disconnect } = useWebSocket({
    // 接收消息回调
    onMessage: (message: WSMessage) => {
      console.log('收到消息:', message);
      
      // 根据消息类型处理
      switch (message.type) {
        case MessageType.GAME_INVITE:
          // 处理约球邀请
          alert(`收到新的约球邀请：${message.data.title}`);
          break;
          
        case MessageType.GAME_CANCEL:
          // 处理约球取消
          alert(`约球已取消：${message.data.reason}`);
          break;
          
        case MessageType.COMMENT_REPLY:
          // 处理评论回复
          alert(`收到评论回复：${message.data.content}`);
          break;
          
        case MessageType.SYSTEM_NOTICE:
          // 处理系统通知
          alert(`系统通知：${message.data.title}`);
          break;
      }
    },
    
    // 连接成功回调
    onConnect: () => {
      console.log('WebSocket 连接成功');
    },
    
    // 断开连接回调
    onDisconnect: () => {
      console.log('WebSocket 断开连接');
    },
    
    // 自动连接（默认 true）
    autoConnect: true,
  });
  
  return (
    <View>
      <Text>连接状态：{isConnected ? '已连接' : '未连接'}</Text>
      
      <Button
        title="发送测试消息"
        onPress={() => {
          sendMessage({
            type: MessageType.SYSTEM_NOTICE,
            data: { action: 'TEST' },
            timestamp: new Date().toISOString(),
            messageId: `test_${Date.now()}`,
          });
        }}
      />
      
      <Button title="手动重连" onPress={reconnect} />
      <Button title="断开连接" onPress={disconnect} />
    </View>
  );
}

// ==================== 示例 2: 在通知页面使用 ====================
export function NotificationsPageWithWS() {
  const { checkConnected } = useWebSocket({
    onMessage: (message: WSMessage) => {
      // 收到新消息时刷新列表
      if ([
        MessageType.GAME_INVITE,
        MessageType.COMMENT_REPLY,
        MessageType.SYSTEM_NOTICE
      ].includes(message.type)) {
        // TODO: 刷新通知列表
        console.log('收到通知类消息，刷新列表');
      }
    },
  });
  
  useEffect(() => {
    // 检查连接状态
    const connected = checkConnected();
    console.log('当前 WebSocket 连接状态:', connected);
  }, [checkConnected]);
  
  return (
    <View>
      <Text>通知列表页面</Text>
      {/* TODO: 通知列表内容 */}
    </View>
  );
}

// ==================== 示例 3: 在约球详情页使用 ====================
interface GameDetailPageProps {
  gameId: number;
}

export function GameDetailPageWithWS({ gameId }: GameDetailPageProps) {
  useWebSocket({
    onMessage: (message: WSMessage) => {
      // 监听当前约球的更新
      if (message.data.gameId === gameId) {
        switch (message.type) {
          case MessageType.GAME_START:
            // 约球即将开始
            alert('比赛即将开始！');
            break;
            
          case MessageType.GAME_CANCEL:
            // 约球被取消
            alert('约球已被取消');
            break;
        }
      }
    },
  });
  
  return (
    <View>
      <Text>约球详情页面</Text>
      {/* TODO: 约球详情内容 */}
    </View>
  );
}

// ==================== 示例 4: 手动控制连接 ====================
export function ManualControlExample() {
  const { 
    isConnected, 
    state, 
    sendMessage, 
    reconnect, 
    disconnect,
    checkConnected 
  } = useWebSocket({
    autoConnect: false, // 不自动连接
  });
  
  return (
    <View>
      <Text>连接状态：{isConnected ? '已连接' : '未连接'}</Text>
      <Text>详细状态：{state}</Text>
      
      <Button
        title="建立连接"
        onPress={() => {
          console.log('手动连接 - 当前是否已连接:', checkConnected());
          reconnect();
        }}
      />
      
      <Button
        title="发送心跳测试"
        onPress={() => {
          const success = sendMessage({
            type: MessageType.HEARTBEAT_ACK,
            data: { test: 'ping' },
            timestamp: new Date().toISOString(),
            messageId: `manual_${Date.now()}`,
          });
          console.log('发送结果:', success ? '成功' : '失败');
        }}
      />
      
      <Button title="断开连接" onPress={disconnect} />
    </View>
  );
}

// ==================== 使用说明 ====================

/**
 * 1. 自动连接（推荐）
 * 
 * import { useWebSocket } from '@/hooks/useWebSocket';
 * 
 * function MyComponent() {
 *   const { isConnected } = useWebSocket({
 *     onMessage: (message) => {
 *       // 处理消息
 *     },
 *   });
 *   
 *   return <Text>{isConnected ? '已连接' : '未连接'}</Text>;
 * }
 * 
 * 特点：
 * - 用户登录后自动连接
 * - 断线自动重连（带退避算法）
 * - 心跳保持连接（30 秒间隔）
 * - 登出自动断开
 */

/**
 * 2. 消息类型说明
 * 
 * MessageType.GAME_INVITE      // 约球邀请
 * MessageType.GAME_CANCEL      // 约球取消
 * MessageType.GAME_START       // 约球开始提醒
 * MessageType.COMMENT_REPLY    // 评论回复
 * MessageType.SYSTEM_NOTICE    // 系统通知
 * MessageType.HEARTBEAT_ACK    // 心跳响应
 */

/**
 * 3. 获取未读消息数
 * 
 * WebSocket 只负责实时推送，获取未读数量仍需通过 HTTP API：
 * 
 * import { getUnreadCount } from '@/services/api';
 * 
 * const count = await getUnreadCount();
 */

/**
 * 4. 标记消息已读
 * 
 * 通过 HTTP API 标记：
 * 
 * import { markNotificationRead } from '@/services/api';
 * 
 * await markNotificationRead(messageId);
 * 
 * 或者通过 WebSocket（如果后端支持）：
 * 
 * const wsService = getWebSocketService();
 * wsService.markMessageRead(messageId);
 */

/**
 * 5. 注意事项
 * 
 * - WebSocket 是单例模式，整个应用只有一个连接
 * - 不要在多个组件中都调用 connect()，使用 useWebSocket hook 即可
 * - 组件卸载时会自动清理回调，不会内存泄漏
 * - 网络切换时会尝试重连，无需手动处理
 */

export default function WebSocketUsageGuide() {
  return (
    <View>
      <Text>WebSocket 使用指南</Text>
      <Text>请参考上面的示例代码</Text>
    </View>
  );
}
