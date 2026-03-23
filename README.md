# 羽毛球约球平台 - Expo App

## 项目概述

这是一个基于 **Expo (React Native)** + **Express.js** 的羽毛球约球平台应用，采用 monorepo 架构（pnpm workspace）。

### 核心功能
- **用户系统**：登录/注册、个人信息管理、等级体系
- **约球系统**：发布约球、浏览约球、加入/退出约球、评论互动
- **场地预约**：查看场馆、选择时间段、在线预订、订单管理
- **消息通知**：实时消息推送（WebSocket）
- **筛选搜索**：按城市、日期、球技等级筛选约球

---

## 目录结构

---

## 技术架构

### 前端技术栈（client/）
- **框架**: Expo SDK 54 (React Native 0.81.5)
- **路由**: Expo Router 6.0（文件路由系统）
- **状态管理**: React Context (AuthContext)
- **UI 组件**: 自定义 Glassmorphism 风格组件
- **网络请求**: Fetch API + AsyncStorage（Token 管理）
- **实时通信**: WebSocket（消息通知）
- **构建工具**: Metro Bundler

### 服务端技术栈（server/）
- **框架**: Express.js
- **API 规范**: RESTful API
- **认证**: JWT Token

---

## 模块功能详解

### 1. 路由与页面架构

#### 路由目录 (`client/app/`)
- **`(tabs)/`**: 主 Tab 导航
  - `index.tsx`: 首页（重定向到 home）
  - `profile.tsx`: 个人中心页
  - `venues.tsx`: 场馆列表页
- **业务页面**:
  - `booking.tsx`: 场地预订页
  - `booking-order.tsx`: 订单确认/详情页
  - `bookings.tsx`: 我的订单列表
  - `game-detail.tsx`: 约球详情页
  - `game-publish.tsx`: 发布约球页
  - `my-games.tsx`: 我发起的/我加入的约球列表
  - `login.tsx`: 登录页
  - `notifications.tsx`: 消息通知页
  - `settings.tsx`: 设置页
  - `venue-detail.tsx`: 场馆详情页

#### 页面实现目录 (`client/screens/`)
与路由一一对应，每个页面包含：
- `index.tsx`: 页面组件实现
- `styles.ts`: 页面样式定义

---

### 2. 核心业务模块

#### 2.1 首页模块 (`screens/home/`)
**功能**:
- 展示约球列表（支持刷新）
- 搜索功能（搜索约球、场馆）
- 筛选功能（城市、日期、最低等级）
- 跳转发布约球

**依赖**:
- `components/GameCard`: 约球卡片组件
- `components/filter/FilterModal`: 筛选弹窗
- `services/api.getGameList`: 获取约球列表接口

**数据流**:
```
用户设置城市 → 获取约球列表 → 渲染卡片 → 点击跳转详情
```

---

#### 2.2 约球详情模块 (`screens/game-detail/`)
**功能**:
- 展示约球详细信息（时间、地点、参与者、费用等）
- 加入/退出约球操作
- 取消约球（发起人专用）
- 评论列表展示与发布

**核心状态**:
- `hasJoined`: 判断当前用户是否已加入
- `joining/quitting/cancelling`: 操作加载状态

**API 调用**:
- `getGameDetail`: 获取约球详情
- `joinGame`: 加入约球
- `quitGame`: 退出约球
- `cancelGame`: 取消约球
- `getGameCommentList`: 获取评论列表
- `publishGameComment`: 发布评论

---

#### 2.3 发布约球模块 (`screens/game-publish/`)
**功能**:
- 选择场馆和场地号
- 选择日期和时间段
- 填写约球信息（标题、内容、人数限制、费用、等级要求）
- 提交发布

**依赖**:
- `SmartDateInput`: 智能日期输入组件
- `createGame`: 创建约球接口

---

#### 2.4 场地预约模块 (`screens/booking/`)
**功能**:
- 显示未来 7 天日期选择器
- 展示各场地时间段可用性（0:可订 / 1:他人预约 / 2:自己预约）
- 多选时间段
- 计算总费用
- 创建订单

**数据结构**:
```typescript
{
  courtId: number,
  timeSlot: string,
  status: 0|1|2,
  price: number
}
```

**API 调用**:
- `getBookingSchedule`: 获取预订日程
- `createOrder`: 创建订单

---

#### 2.5 订单模块 (`screens/booking-order/`)
**功能**:
- 订单详情展示（场馆信息、时间、价格明细）
- 订单状态管理:
  - **待支付 (0)**: 取消订单、立即支付
  - **已支付 (1)**: 联系场馆、取消订单
  - **已取消/已退款/已完成 (2/3/4)**: 删除订单

**支付流程**:
```
选择支付方式 → 确认支付 → 调用 payOrder → 跳转订单列表
```

**API 调用**:
- `getOrderDetail`: 获取订单详情
- `payOrder`: 支付订单
- `cancelOrder`: 取消订单

---

#### 2.6 个人中心模块 (`screens/profile/`)
**功能**:
- 用户信息展示（头像、昵称、等级、位置）
- 编辑个人信息入口
- 菜单导航:
  - **约球管理**: 我发起的、我加入的
  - **预约管理**: 我的订单
  - **其他**: 消息通知、设置

**未读消息徽章**:
- 通过 `getUnreadCount` 接口获取未读数量
- 在"消息通知"菜单项上显示红点

---

### 3. 通用组件模块

#### 基础组件 (`client/components/`)
- **Screen**: 页面容器（统一背景、安全区域）
- **DecorativeBackground**: 装饰性背景
- **GlassCard**: 毛玻璃效果卡片
- **GlassButton/GradientButton**: 渐变按钮
- **GameCard**: 约球卡片
- **VenueCard**: 场馆卡片
- **LevelBadge**: 等级徽章
- **SmartDateInput**: 智能日期输入
- **ThemedText/ThemedView**: 主题化组件

#### 功能组件
- **filter/FilterModal**: 筛选弹窗（城市、日期、等级）
- **profile/EditProfileModal**: 编辑资料弹窗
- **WebSocketNotificationListener**: WebSocket 消息监听

---

### 4. 服务层

#### API 服务 (`client/services/api.ts`)
**模块化分类**:
1. **用户认证**: login, register, getUserProfile, updateUserProfile
2. **约球模块**: getGameList, getGameDetail, createGame, joinGame, quitGame, cancelGame
3. **评论模块**: getGameCommentList, publishGameComment
4. **场地预约**: getVenueList, getVenueDetail, getBookingSchedule, getCourtsByVenue
5. **订单模块**: createOrder, getOrderDetail, payOrder, cancelOrder
6. **消息模块**: getNotifications, markAsRead, getUnreadCount

**请求拦截器**:
- 自动附加 Token 到 Authorization header
- 统一错误处理

---

#### WebSocket 服务 (`client/services/websocket.ts`)
**功能**:
- 建立 WebSocket 连接
- 接收实时消息通知
- 断线重连机制
- Token 认证

**使用场景**:
- 新消息到达时推送通知
- 约球状态变更通知

---

### 5. 认证系统

#### AuthContext (`client/contexts/AuthContext.tsx`)
**提供的能力**:
- `user`: 当前用户信息
- `token`: 认证 Token
- `isLoading`: 加载状态
- `isAuthenticated`: 是否已登录
- `login`: 登录方法
- `register`: 注册方法
- `logout`: 退出登录
- `refreshUser`: 刷新用户信息

**初始化流程**:
```
1. 从 AsyncStorage 读取 Token
2. 验证 Token 有效性（调用 getUserProfile）
3. 设置用户信息和 WebSocket 认证
4. 完成初始化
```

**登录流程**:
```
输入手机号密码 → apiLogin → 保存 Token → 获取用户信息 → 设置 WebSocket 认证
```

---

### 6. 数据类型定义 (`client/types/`)

**核心类型**:
- **User**: 用户信息（userId, phone, nickname, avatarUrl, badmintonLevel, city, district, school 等）
- **Game**: 约球信息（id, title, content, gameDate, startTime, endTime, courtName, participants 等）
- **Venue**: 场馆信息
- **Order**: 订单信息（orderNo, status, totalPrice, courtName, bookingDate 等）
- **Notification**: 通知消息
- **Court**: 场地信息
- **BookingSlot**: 预订时间段

---

## 开发规范

### 路径别名
Expo 配置了 `@/` 路径别名指向 `client/` 目录：
```tsx
// ✅ 推荐
import { Screen } from '@/components/Screen';

// ❌ 避免
import { Screen } from '../../../components/Screen';
```

### 依赖管理
- **禁止**在根目录安装依赖
- **必须**在 `client/` 或 `server/` 各自目录安装依赖
- 执行 `pnpm i` 统一安装所有依赖

### 代码风格
- 使用 TypeScript 严格模式
- 函数组件 + Hooks
- 使用 `useMemo`, `useCallback` 优化性能
- 统一的日志输出格式（带标签）

---

## 本地开发

### 启动命令
运行 coze dev 可以同时启动前端和后端服务，如果端口已占用，该命令会先杀掉占用端口的进程再启动，也可以用来重启前端和后端服务

```bash
coze dev
```

### 单独启动前端
```bash
cd client
pnpm start
```

默认访问地址：http://localhost:8082

---

## API 文档
详细接口定义见 `doc/C端最终版.openapi.json`

## 安装依赖

### 命令

```bash
pnpm i
```

### 新增依赖约束

如果需要新增依赖，需在 client 和 server 各自的目录添加（原因：隔离前后端的依赖），禁止在根目录直接安装依赖

### 新增依赖标准流程

- 编辑 `client/package.json` 或 `server/package.json`
- 在根目录执行 `pnpm i`

## Expo 开发规范

### 路径别名

Expo 配置了 `@/` 路径别名指向 `client/` 目录：

```tsx
// 正确
import { Screen } from '@/components/Screen';

// 避免相对路径
import { Screen } from '../../../components/Screen';
```

## 本地开发

运行 coze dev 可以同时启动前端和后端服务，如果端口已占用，该命令会先杀掉占用端口的进程再启动，也可以用来重启前端和后端服务

```bash
coze dev
```
