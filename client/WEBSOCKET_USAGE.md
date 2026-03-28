# WebSocket 使用指南

## 快速开始

### 1. 基础用法（推荐）

```typescript
import { useWebSocket } from '@/hooks/useWebSocket';
import { MessageType } from '@/types';

function MyComponent() {
  const { isConnected } = useWebSocket({
    onMessage: (message) => {
      console.log('收到消息:', message);
      
      // 根据消息类型处理
      switch (message.type) {
        case MessageType.GAME_INVITE:
          alert(`收到约球邀请：${message.data.title}`);
          break;
        case MessageType.COMMENT_REPLY:
          alert(`收到评论回复`);
          break;
      }
    },
  });
  
  return <Text>{isConnected ? '已连接' : '未连接'}</Text>;
}
```

**特点：**
- ✅ 用户登录后自动连接
- ✅ 断线自动重连（带退避算法）
- ✅ 心跳保持连接（30 秒间隔）
- ✅ 登出自动断开
- ✅ 无需手动管理

---

## 消息类型

```typescript
enum MessageType {
  GAME_INVITE = 'GAME_INVITE',      // 约球邀请
  GAME_CANCEL = 'GAME_CANCEL',      // 约球取消
  GAME_START = 'GAME_START',        // 约球开始提醒
  COMMENT_REPLY = 'COMMENT_REPLY',  // 评论回复
  SYSTEM_NOTICE = 'SYSTEM_NOTICE',  // 系统通知
  HEARTBEAT_ACK = 'HEARTBEAT_ACK'   // 心跳响应
}
```

---

## 完整示例

### 在通知页面使用

```typescript
import React, { useEffect, useState } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import { MessageType, WSMessage } from '@/types';
import { getUnreadCount } from '@/services/api';

export default function NotificationsPage() {
  const [unreadCount, setUnreadCount] = useState(0);
  
  const { isConnected } = useWebSocket({
    onMessage: async (message: WSMessage) => {
      // 收到新消息时刷新列表和未读数
      if ([
        MessageType.GAME_INVITE,
        MessageType.COMMENT_REPLY,
        MessageType.SYSTEM_NOTICE
      ].includes(message.type)) {
        // TODO: 刷新通知列表
        console.log('收到通知，刷新列表');
        
        // 更新未读数量
        const response = await getUnreadCount();
        if (response.code === 200) {
          setUnreadCount(response.data);
        }
      }
    },
  });
  
  useEffect(() => {
    // 初始化获取未读数
    getUnreadCount().then(res => {
      if (res.code === 200) {
        setUnreadCount(res.data);
      }
    });
  }, []);
  
  return (
    <View>
      <Text>通知列表</Text>
      <Text>WebSocket: {isConnected ? '已连接' : '未连接'}</Text>
      <Text>未读消息：{unreadCount}</Text>
    </View>
  );
}
```

---

### 在约球详情页使用

```typescript
import React from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import { MessageType } from '@/types';

interface GameDetailPageProps {
  gameId: number;
}

export default function GameDetailPage({ gameId }: GameDetailPageProps) {
  useWebSocket({
    onMessage: (message) => {
      // 只监听当前约球的消息
      if (message.data.gameId === gameId) {
        switch (message.type) {
          case MessageType.GAME_START:
            alert('比赛即将开始！');
            break;
          case MessageType.GAME_CANCEL:
            alert('约球已被取消');
            break;
        }
      }
    },
  });
  
  return (
    <View>
      <Text>约球详情</Text>
    </View>
  );
}
```

---

## 高级用法

### 手动控制连接

```typescript
import { useWebSocket } from '@/hooks/useWebSocket';

export default function ManualControlComponent() {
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
      <Text>状态：{isConnected ? '已连接' : '未连接'}</Text>
      <Text>详细状态：{state}</Text>
      
      <Button
        title="建立连接"
        onPress={() => reconnect()}
      />
      
      <Button
        title="发送测试消息"
        onPress={() => {
          const success = sendMessage({
            type: MessageType.SYSTEM_NOTICE,
            data: { action: 'TEST' },
            timestamp: new Date().toISOString(),
            messageId: `test_${Date.now()}`,
          });
          console.log('发送结果:', success);
        }}
      />
      
      <Button
        title="断开连接"
        onPress={disconnect}
      />
    </View>
  );
}
```

---

## API 说明

### useWebSocket Hook

```typescript
function useWebSocket(options: UseWebSocketOptions) {
  // ...
}

interface UseWebSocketOptions {
  onMessage?: (message: WSMessage) => void;  // 消息回调
  onConnect?: () => void;                     // 连接成功回调
  onDisconnect?: () => void;                  // 断开连接回调
  autoConnect?: boolean;                      // 是否自动连接，默认 true
}
```

### 返回值

```typescript
{
  isConnected: boolean;           // 是否已连接
  state: WSConnectionState;       // 详细连接状态
  sendMessage: (msg) => boolean;  // 发送消息
  reconnect: () => void;          // 重连
  disconnect: () => void;         // 断开连接
  checkConnected: () => boolean;  // 检查连接状态
}
```

### 连接状态枚举

```typescript
enum WSConnectionState {
  CONNECTING = 'CONNECTING',     // 连接中
  CONNECTED = 'CONNECTED',       // 已连接
  DISCONNECTED = 'DISCONNECTED', // 已断开
  RECONNECTING = 'RECONNECTING'  // 重连中
}
```

---

## 配置说明

### WebSocket 服务配置（websocket.ts）

```typescript
{
  baseUrl: string;                    // WebSocket 服务器地址
  heartbeatInterval: 30000,           // 心跳间隔（毫秒），默认 30 秒
  heartbeatTimeout: 90000,            // 心跳超时时间（毫秒），默认 90 秒
  maxReconnectDelay: 30000,           // 最大重连间隔（毫秒），默认 30 秒
}
```

### URL 格式

```
ws://localhost:8081/websocket?token={token}
```

- **baseUrl**: 从环境变量 `EXPO_PUBLIC_BACKEND_BASE_URL` 读取，自动转换为 ws:// 协议
- **token**: 认证令牌，通过 URL 参数传递
- **注意**: 不需要 userId，后端会从 token 中解析

---

## 重连机制

### 退避算法

```
第 1 次重连：1 秒后
第 2 次重连：2 秒后
第 3 次重连：4 秒后
第 4 次重连：8 秒后
第 5 次重连：16 秒后
第 6 次及以后：30 秒后（最大值）
```

### 特性

- ✅ 无限重试次数
- ✅ 指数退避，避免频繁请求
- ✅ 最大延迟限制（30 秒）
- ✅ 网络恢复后自动重连

---

## 心跳机制

### 心跳格式

- **客户端发送**: 字符串 `'heartbeat'`
- **服务端响应**: 字符串 `'heartbeat_ack'` 或包含 'heartbeat' 的字符串

### 工作流程

```
客户端每 30 秒发送 'heartbeat' → 服务端返回 'heartbeat_ack'
            ↓
    如果 90 秒内没收到响应
            ↓
        判定为超时
            ↓
      主动断开并重连
```

### 配置建议

- **心跳间隔**: 30 秒（推荐）
- **超时时间**: 90 秒（心跳间隔的 3 倍）
- 根据实际网络环境调整

---

## 常见问题

### Q: 如何在多个组件中使用？

A: 直接使用 `useWebSocket` hook，WebSocket 是单例模式，不会重复连接：

```typescript
// 组件 A
const { isConnected } = useWebSocket({ onMessage: handleMsgA });

// 组件 B
const { isConnected } = useWebSocket({ onMessage: handleMsgB });

// 两个组件共享同一个 WebSocket 连接
```

### Q: 如何获取未读消息数？

A: WebSocket 只负责实时推送，获取数量需要通过 HTTP API：

```typescript
import { getUnreadCount } from '@/services/api';

const response = await getUnreadCount();
const count = response.data;
```

### Q: 如何标记消息已读？

A: 通过 HTTP API 标记：

```typescript
import { markNotificationRead } from '@/services/api';

await markNotificationRead(messageId);
```

### Q: 如何处理不同类型的消息？

A: 在 `onMessage` 回调中使用 switch 语句：

```typescript
onMessage: (message) => {
  switch (message.type) {
    case MessageType.GAME_INVITE:
      // 处理约球邀请
      break;
    case MessageType.COMMENT_REPLY:
      // 处理评论回复
      break;
    // ... 其他类型
  }
}
```

### Q: 什么时候需要手动控制连接？

A: 大多数情况使用 `autoConnect: true`（默认）即可。只有在以下场景需要手动控制：

- 用户手动切换账号
- 进入特定页面才需要连接
- 测试调试时

---

## 注意事项

⚠️ **重要提示**

1. **不要在多个组件中都调用 connect()** - 使用 hook 即可，会自动管理
2. **组件卸载会自动清理回调** - 不会内存泄漏
3. **网络切换会自动重连** - 无需手动处理
4. **WebSocket 是单例模式** - 整个应用只有一个连接
5. **token 过期时需要重新登录** - WebSocket 会自动断开

---

## 文件结构

```
client/
├── services/
│   └── websocket.ts          # WebSocket 服务类（核心实现）
├── hooks/
│   └── useWebSocket.ts       # React Hook（推荐使用）
├── types/
│   └── index.ts              # 类型定义（MessageType 等）
└── components/
    └── WebSocketExample.tsx  # 使用示例（参考）
```

---

## 下一步

1. 在需要的页面或组件中导入 `useWebSocket`
2. 根据你的业务需求处理消息
3. 可选：添加 UI 显示连接状态
4. 测试：登录 → 查看控制台日志 → 接收消息

---

## 技术支持

遇到问题请查看：
- 浏览器/App 控制台的 `[WS]` 和 `[useWS]` 日志
- 确保后端 WebSocket 服务已启动
- 检查 token 是否有效
- 确认网络连接正常
