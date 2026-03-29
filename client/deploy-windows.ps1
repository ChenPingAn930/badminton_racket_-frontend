# ============================================
# Windows PowerShell 一键部署脚本
# ============================================

Write-Host "============================================" -ForegroundColor Blue
Write-Host "   Expo 前端 Docker 一键部署脚本 (Windows)   " -ForegroundColor Blue
Write-Host "============================================" -ForegroundColor Blue
Write-Host ""

# 检查 Docker 是否安装
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker 已安装：$dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker 未安装，请先安装 Docker Desktop" -ForegroundColor Red
    Write-Host "下载地址：https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# 检查是否在正确的目录
if (-not (Test-Path "docker-compose.yml")) {
    Write-Host "❌ 请在 client 目录下运行此脚本" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Blue
Write-Host "   选择部署模式                             " -ForegroundColor Blue
Write-Host "============================================" -ForegroundColor Blue
Write-Host "1. 快速部署（使用默认配置）"
Write-Host "2. 自定义部署（手动配置后端地址）"
Write-Host "3. 仅构建镜像"
Write-Host "4. 停止并清理"
Write-Host ""

$deployMode = Read-Host "请选择部署模式 (1/2/3/4)"

switch ($deployMode) {
    "1" {
        Write-Host ""
        Write-Host ">>> 快速部署模式" -ForegroundColor Blue
        
        # 检查 .env.production
        if (-not (Test-Path ".env.production")) {
            Write-Host "⚠️  未找到 .env.production，将使用默认配置" -ForegroundColor Yellow
            @"
EXPO_PUBLIC_BACKEND_BASE_URL=http://host.docker.internal:8081
"@ | Out-File -FilePath ".env.production" -Encoding UTF8
        }
        
        # 构建并启动
        Write-Host ">>> 构建 Docker 镜像..." -ForegroundColor Blue
        docker-compose build
        
        Write-Host ">>> 启动容器..." -ForegroundColor Blue
        docker-compose up -d
        
        Write-Host ""
        Write-Host "✅ 部署成功！" -ForegroundColor Green
        Write-Host "📝 访问地址：http://localhost" -ForegroundColor Yellow
        Write-Host "📝 查看日志：docker-compose logs -f" -ForegroundColor Yellow
    }
    
    "2" {
        Write-Host ""
        Write-Host ">>> 自定义部署模式" -ForegroundColor Blue
        
        $backendUrl = Read-Host "请输入后端 API 地址 (例如：http://host.docker.internal:8081)"
        
        # 创建配置文件
@"
EXPO_PUBLIC_BACKEND_BASE_URL=$backendUrl
"@ | Out-File -FilePath ".env.production" -Encoding UTF8
        
        Write-Host "✅ 配置文件已创建" -ForegroundColor Green
        
        # 构建并启动
        Write-Host ">>> 构建 Docker 镜像..." -ForegroundColor Blue
        docker-compose build
        
        Write-Host ">>> 启动容器..." -ForegroundColor Blue
        docker-compose up -d
        
        Write-Host ""
        Write-Host "✅ 部署成功！" -ForegroundColor Green
        Write-Host "📝 访问地址：http://localhost" -ForegroundColor Yellow
    }
    
    "3" {
        Write-Host ""
        Write-Host ">>> 仅构建镜像" -ForegroundColor Blue
        
        $imageName = Read-Host "请输入镜像名称 (默认：expo-frontend)"
        if ([string]::IsNullOrWhiteSpace($imageName)) {
            $imageName = "expo-frontend"
        }
        
        Write-Host ">>> 构建镜像 $imageName ..." -ForegroundColor Blue
        docker build -t $imageName .
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ 镜像构建成功" -ForegroundColor Green
            Write-Host "📝 运行命令：docker run -d -p 80:80 --name expo-frontend $imageName" -ForegroundColor Yellow
        } else {
            Write-Host "❌ 镜像构建失败" -ForegroundColor Red
            exit 1
        }
    }
    
    "4" {
        Write-Host ""
        Write-Host ">>> 停止并清理" -ForegroundColor Blue
        
        $confirm = Read-Host "⚠️  此操作将停止并删除所有容器，确认继续？(y/n)"
        
        if ($confirm -eq "y") {
            docker-compose down
            
            $removeImage = Read-Host "是否同时删除镜像？(y/n)"
            if ($removeImage -eq "y") {
                $images = docker images --filter reference="expo-frontend*" --format "{{.ID}}"
                foreach ($image in $images) {
                    docker rmi $image
                }
            }
            
            Write-Host "✅ 清理完成" -ForegroundColor Green
        } else {
            Write-Host "⚠️  操作已取消" -ForegroundColor Yellow
        }
    }
    
    default {
        Write-Host "❌ 无效的选择" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "🎉 部署完成！" -ForegroundColor Green
Write-Host ""
Write-Host "============================================" -ForegroundColor Blue
Write-Host "   常用运维命令                              " -ForegroundColor Blue
Write-Host "============================================" -ForegroundColor Blue
Write-Host "查看状态：docker ps"
Write-Host "查看日志：docker-compose logs -f"
Write-Host "重启服务：docker-compose restart"
Write-Host "停止服务：docker-compose down"
Write-Host "============================================" -ForegroundColor Blue
