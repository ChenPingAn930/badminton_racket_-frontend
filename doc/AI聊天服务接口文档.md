# AI聊天服务接口文档

## 概述

本文档描述了Platform AI服务提供的聊天相关接口，包括获取聊天列表和获取聊天历史记录的功能。

**基础路径**: `/client/AI`

**认证方式**: 所有接口都需要在请求头中携带 `X-User-Key` 进行用户认证（由网关透传）

---

## 1. 获取聊天列表接口

### 接口信息

- **接口路径**: `GET /client/AI/chat-list`
- **接口描述**: 获取当前用户的聊天会话列表，按更新时间降序排列
- **是否需要登录**: 是

### 请求参数

#### 请求头

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-User-Key | String | 是 | 用户唯一标识（由网关透传） |

#### 查询参数

无

### 响应格式

#### 成功响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "sessionId": "chat_001",
      "lastMessage": "你好，我想咨询一下羽毛球场地预订",
      "updatedAt": "2024-01-15T14:30:00"
    },
    {
      "sessionId": "chat_002",
      "lastMessage": "谢谢你的帮助",
      "updatedAt": "2024-01-14T10:20:00"
    }
  ]
}
```

#### 响应字段说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| code | Integer | 状态码，200表示成功 |
| message | String | 响应消息 |
| data | Array | 聊天会话列表 |
| data[].sessionId | String | 会话ID |
| data[].lastMessage | String | 该会话的最后一条消息内容 |
| data[].updatedAt | DateTime | 最后更新时间（ISO 8601格式） |

#### 失败响应

**用户未登录**
```json
{
  "code": 500,
  "message": "用户未登录",
  "data": null
}
```

**系统错误**
```json
{
  "code": 500,
  "message": "获取聊天列表失败",
  "data": null
}
```

### 示例

#### cURL示例

```bash
curl -X GET "http://localhost:8087/client/AI/chat-list" \
  -H "X-User-Key: user_12345"
```

#### Java示例

```java
@GetMapping("/chat-list")
public Result<List<ChatSessionVO>> getChatList(HttpServletRequest httpRequest) {
    // 实现代码
}
```

---

## 2. 获取聊天历史记录接口

### 接口信息

- **接口路径**: `GET /client/AI/chat-history/{chatid}`
- **接口描述**: 获取指定会话的完整聊天记录，按时间升序排列
- **是否需要登录**: 是

### 请求参数

#### 路径参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| chatid | String | 是 | 会话ID |

#### 请求头

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-User-Key | String | 是 | 用户唯一标识（由网关透传） |

### 响应格式

#### 成功响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": [
    {
      "id": 1,
      "role": "user",
      "content": "你好，我想咨询一下羽毛球场地预订",
      "createdAt": "2024-01-15T14:25:00"
    },
    {
      "id": 2,
      "role": "assistant",
      "content": "您好！我可以帮您查询羽毛球场地信息。请问您想查询哪个区域的场地？",
      "createdAt": "2024-01-15T14:25:05"
    },
    {
      "id": 3,
      "role": "user",
      "content": "朝阳区的",
      "createdAt": "2024-01-15T14:26:00"
    },
    {
      "id": 4,
      "role": "assistant",
      "content": "好的，让我为您查询朝阳区的羽毛球场地...",
      "createdAt": "2024-01-15T14:26:03"
    }
  ]
}
```

#### 响应字段说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| code | Integer | 状态码，200表示成功 |
| message | String | 响应消息 |
| data | Array | 聊天消息列表（按时间升序） |
| data[].id | Long | 消息ID |
| data[].role | String | 角色，user表示用户，assistant表示AI助手 |
| data[].content | String | 消息内容 |
| data[].createdAt | DateTime | 创建时间（ISO 8601格式） |

#### 失败响应

**用户未登录**
```json
{
  "code": 500,
  "message": "用户未登录",
  "data": null
}
```

**无权访问该会话**
```json
{
  "code": 500,
  "message": "无权访问该会话",
  "data": null
}
```

**系统错误**
```json
{
  "code": 500,
  "message": "获取聊天历史记录失败",
  "data": null
}
```

### 示例

#### cURL示例

```bash
curl -X GET "http://localhost:8087/client/AI/chat-history/chat_001" \
  -H "X-User-Key: user_12345"
```

#### Java示例

```java
@GetMapping("/chat-history/{chatid}")
public Result<List<ChatMessageDetailVO>> getChatHistory(
        @PathVariable("chatid") String chatid,
        HttpServletRequest httpRequest) {
    // 实现代码
}
```

---

## 3. AI服务接口（已存在）

### 接口信息

- **接口路径**: `POST /client/AI/AIservice`
- **接口描述**: 与AI助手进行对话，支持会话上下文
- **是否需要登录**: 是

### 请求参数

#### 请求头

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| X-User-Key | String | 是 | 用户唯一标识（由网关透传） |
| Content-Type | String | 是 | application/json |

#### 请求体

```json
{
  "message": "你好，我想咨询一下羽毛球场地预订",
  "chatid": "chat_001"
}
```

#### 请求字段说明

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| message | String | 是 | 用户发送的消息内容 |
| chatid | String | 是 | 会话ID，用于保持对话上下文 |

### 响应格式

#### 成功响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "response": "您好！我可以帮您查询羽毛球场地信息。请问您想查询哪个区域的场地？"
  }
}
```

#### 响应字段说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| code | Integer | 状态码，200表示成功 |
| message | String | 响应消息 |
| data | Object | 响应数据 |
| data.response | String | AI助手的回复内容 |

---

## 通用说明

### 状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 操作成功 |
| 500 | 系统内部错误或业务错误 |

### 认证说明

所有接口都需要通过网关进行认证，网关会在请求头中添加 `X-User-Key` 字段。服务端通过该字段查询用户信息并验证用户身份。

### 数据安全

- 用户只能访问属于自己的聊天会话
- 尝试访问其他用户的会话将返回"无权访问该会话"错误
- 所有用户相关的操作都会记录日志

### 排序规则

- **聊天列表接口**: 按会话的最后更新时间降序排列（最新的在前）
- **聊天历史接口**: 按消息的创建时间升序排列（最早的在前，符合对话的自然顺序）

---

## 更新记录

| 版本 | 日期 | 更新内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2024-01-15 | 初始版本，添加聊天列表和聊天历史接口 | Lingma |
