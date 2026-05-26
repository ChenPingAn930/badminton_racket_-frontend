# AI搜索帖子接口文档

## 概述

本文档描述了Platform AI服务提供的AI搜索帖子相关接口，允许用户使用自然语言进行复杂查询，如"明天下午朝阳区适合新手的局"等。

**基础路径**: `/client/AI`

**认证方式**: 所有接口都需要在请求头中携带 `X-User-Key` 进行用户认证（由网关透传）

---

## 1. AI搜索帖子接口

### 接口信息

- **接口路径**: `POST /client/AI/search-posts`
- **接口描述**: 使用自然语言搜索约球帖子，支持复杂的语义查询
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
  "query": "明天下午朝阳区适合新手的局",
  "pageNum": 1,
  "pageSize": 10
}
```

#### 请求字段说明

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| query | String | 是 | 自然语言查询语句，如"明天下午朝阳区适合新手的局" |
| pageNum | Integer | 否 | 页码，默认为1 |
| pageSize | Integer | 否 | 每页数量，默认为10，最大为50 |

### 响应格式

#### 成功响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "total": 25,
    "pageNum": 1,
    "pageSize": 10,
    "records": [
      {
        "id": 1,
        "title": "周末羽毛球活动",
        "content": "欢迎新手参加，大家一起切磋技艺",
        "gameDate": "2024-01-20",
        "startTime": "14:00",
        "endTime": "16:00",
        "courtName": "朝阳体育馆",
        "currentParticipants": 3,
        "maxParticipants": 8,
        "minLevel": 1,
        "maxLevel": 5,
        "publisherNickname": "张三",
        "publisherAvatarUrl": "https://example.com/avatar.jpg",
        "publisherLevel": 3,
        "city": "北京市",
        "district": "朝阳区",
        "coverMedia": ["https://example.com/image1.jpg"]
      }
    ]
  }
}
```

#### 响应字段说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| code | Integer | 状态码，200表示成功 |
| message | String | 响应消息 |
| data | Object | 分页数据对象 |
| data.total | Long | 总记录数 |
| data.pageNum | Integer | 当前页码 |
| data.pageSize | Integer | 每页数量 |
| data.records | Array | 约球帖子列表 |
| data.records[].id | Long | 约球ID |
| data.records[].title | String | 标题 |
| data.records[].content | String | 内容描述 |
| data.records[].gameDate | String | 活动日期，格式yyyy-MM-dd |
| data.records[].startTime | String | 开始时间，格式HH:mm |
| data.records[].endTime | String | 结束时间，格式HH:mm |
| data.records[].courtName | String | 场地名称 |
| data.records[].currentParticipants | Integer | 当前参与人数 |
| data.records[].maxParticipants | Integer | 最大参与人数 |
| data.records[].minLevel | Integer | 最低等级要求 |
| data.records[].maxLevel | Integer | 最高等级要求 |
| data.records[].publisherNickname | String | 发布者昵称 |
| data.records[].publisherAvatarUrl | String | 发布者头像URL |
| data.records[].publisherLevel | Integer | 发布者等级 |
| data.records[].city | String | 城市 |
| data.records[].district | String | 区县 |
| data.records[].coverMedia | Array | 封面媒体URL列表 |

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
  "message": "AI搜索失败",
  "data": null
}
```

### 示例

#### cURL示例

```bash
curl -X POST "http://localhost:8087/client/AI/search-posts" \
  -H "X-User-Key: user_12345" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "明天下午朝阳区适合新手的局",
    "pageNum": 1,
    "pageSize": 10
  }'
```

#### Java示例

```java
@PostMapping("/search-posts")
public Result<PageResult<GameInfoDTO>> searchPosts(
        @RequestBody AiSearchPostRequestDTO request, 
        HttpServletRequest httpRequest) {
    // 实现代码
}
```

---

## 2. AI解析查询条件接口（内部使用）

### 接口信息

- **接口路径**: `POST /internal/AI/parse-query`
- **接口描述**: 将自然语言查询解析为结构化查询条件
- **是否需要登录**: 否（内部调用）

### 请求参数

#### 请求体

```json
{
  "query": "明天下午朝阳区适合新手的局"
}
```

#### 请求字段说明

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| query | String | 是 | 自然语言查询语句 |

### 响应格式

#### 成功响应

```json
{
  "code": 200,
  "message": "操作成功",
  "data": {
    "cityCode": "110105",
    "gameDate": "2024-01-20",
    "timeRange": "afternoon",
    "minLevel": 1,
    "maxLevel": 5,
    "keywords": ["新手", "羽毛球"]
  }
}
```

#### 响应字段说明

| 字段名 | 类型 | 说明 |
|--------|------|------|
| code | Integer | 状态码，200表示成功 |
| message | String | 响应消息 |
| data | Object | 解析后的查询条件 |
| data.cityCode | String | 城市编号 |
| data.gameDate | String | 日期，格式yyyy-MM-dd |
| data.timeRange | String | 时间段：morning/afternoon/evening |
| data.minLevel | Integer | 最低等级要求 |
| data.maxLevel | Integer | 最高等级要求 |
| data.keywords | Array | 关键词列表 |

---

## 通用说明

### 状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 操作成功 |
| 500 | 系统内部错误或业务错误 |

### 认证说明

所有接口都需要通过网关进行认证，网关会在请求头中添加 `X-User-Key` 字段。服务端通过该字段查询用户信息并验证用户身份。

### AI解析能力

AI搜索接口能够理解以下类型的自然语言查询：

1. **时间相关**：
   - "明天"、"后天"、"下周一"
   - "上午"、"下午"、"晚上"
   - "周末"、"工作日"

2. **地点相关**：
   - "朝阳区"、"海淀区"
   - "北京"、"上海"
   - "附近的"

3. **技能等级**：
   - "新手"、"初级"、"中级"、"高级"
   - "适合初学者"
   - "高手来"

4. **其他条件**：
   - "人多的"、"人少的"
   - "免费的"、"收费的"
   - "室内"、"室外"

### 数据安全

- 用户只能访问公开的约球帖子
- 已取消或已结束的帖子不会出现在搜索结果中
- 所有用户相关的操作都会记录日志

### 性能优化

- AI解析结果会缓存到Redis中，相同查询直接返回缓存结果
- 缓存过期时间：30分钟
- 分页查询采用数据库层面分页，避免内存溢出

---

## 更新记录

| 版本 | 日期 | 更新内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2024-01-15 | 初始版本，添加AI搜索帖子接口 | Lingma |