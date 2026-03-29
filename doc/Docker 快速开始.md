# 🚀 Docker 快速部署指南

## ✅ 文件清单

项目中已包含以下 Docker 相关文件：

- ✅ `Dockerfile` - Docker 构建配置
- ✅ `nginx.conf` - Nginx 服务器配置
- ✅ `docker-compose.yml` - Docker Compose 配置
- ✅ `deploy-linux.sh` - Linux 一键部署脚本
- ✅ `deploy-windows.ps1` - Windows 一键部署脚本
- ✅ `.env.production` - 生产环境配置（需创建）

---

## 🎯 3 分钟快速部署

### 方式 A：使用一键部署脚本（最简单）

#### Linux 用户：

```bash
cd client
chmod +x deploy-linux.sh
./deploy-linux.sh
# 选择 1（快速部署）
```

#### Windows 用户：

打开 PowerShell（管理员），运行：

```powershell
cd C:\path\to\client
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\deploy-windows.ps1
# 选择 1（快速部署）
```

### 方式 B：手动命令部署

#### 步骤 1：创建环境配置文件

```bash
# Linux/Mac
cat > .env.production << EOF
EXPO_PUBLIC_BACKEND_BASE_URL=http://host.docker.internal:8081
EOF

# Windows PowerShell
@"
EXPO_PUBLIC_BACKEND_BASE_URL=http://host.docker.internal:8081
"@ | Out-File -FilePath ".env.production" -Encoding UTF8
```

#### 步骤 2：构建并启动

```bash
# 使用 Docker Compose（推荐）
docker-compose up -d --build

# 或使用纯 Docker 命令
docker build -t expo-frontend .
docker run -d --name expo-frontend -p 80:80 --restart unless-stopped expo-frontend
```

---

## 🔍 验证部署

### 检查容器状态

```bash
# Docker Compose
docker-compose ps

# 或纯 Docker
docker ps
```

### 查看日志

```bash
# Docker Compose
docker-compose logs -f

# 或纯 Docker
docker logs -f expo-frontend
```

### 测试访问

打开浏览器访问：`http://localhost` 或 `http://服务器IP`

---

## ⚙️ 配置说明

### 环境变量（.env.production）

```bash
# 后端 API 地址（根据实际情况修改）
EXPO_PUBLIC_BACKEND_BASE_URL=http://host.docker.internal:8081
```

**常见配置**：

| 场景 | 配置值 |
|------|--------|
| 后端在同一台服务器 | `http://host.docker.internal:8081` |
| 后端在其他服务器 | `http://192.168.1.100:8081` |
| 使用域名 | `https://api.yourdomain.com` |
| 本地测试 | `http://localhost:8081` |

---

## 🛠️ 常用运维命令

```bash
# 查看容器状态
docker ps

# 查看日志
docker-compose logs -f

# 重启服务
docker-compose restart

# 停止服务
docker-compose down

# 重新构建并启动
docker-compose up -d --build

# 清理未使用的容器
docker system prune -f
```

---

## ❓ 常见问题

### Q1: Docker 构建失败？

**解决**：
```bash
# 清理缓存
docker system prune -a

# 不使用缓存重新构建
docker-compose build --no-cache
```

### Q2: 容器无法访问后端？

**解决**：
1. 检查后端是否运行：`curl http://localhost:8081`
2. 如果是 Docker 版本 < 20.10，使用宿主机 IP：
   ```bash
   EXPO_PUBLIC_BACKEND_BASE_URL=http://172.17.0.1:8081
   ```

### Q3: 端口 80 被占用？

**解决**：
修改 `docker-compose.yml`：
```yaml
ports:
  - "8080:80"  # 改为其他端口
```

---

## 📋 部署检查清单

- [ ] Docker 已安装（版本 >= 20.10）
- [ ] 项目已上传到服务器
- [ ] `.env.production` 已创建
- [ ] 后端服务正在运行（端口 8081）
- [ ] 防火墙已开放 80 端口
- [ ] 可以通过浏览器访问

---

## 🎉 部署完成！

访问 `http://服务器IP` 即可看到应用。

详细文档请查看：`前端部署指南.md`
