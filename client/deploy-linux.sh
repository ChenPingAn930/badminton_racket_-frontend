#!/bin/bash

# ============================================
# Expo 前端 Docker 一键部署脚本（Linux 版）
# ============================================

set -e

# 彩色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "============================================"
echo "   Expo 前端 Docker 一键部署脚本            "
echo "============================================"
echo -e "${NC}"

# 检查是否在项目根目录
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ 请在 client 目录下运行此脚本${NC}"
    exit 1
fi

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker 未安装，请先安装 Docker${NC}"
    echo "安装指南：https://docs.docker.com/engine/install/"
    exit 1
fi
echo -e "${GREEN}✅ Docker 已安装：$(docker --version)${NC}"

# 检查 Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker Compose 未安装，正在安装...${NC}"
    sudo curl -L "https://github.com/docker/compose/releases/download/v2.24.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi
echo -e "${GREEN}✅ Docker Compose 已安装：$(docker-compose --version)${NC}"

echo ""
echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}   选择部署模式                             ${NC}"
echo -e "${BLUE}============================================${NC}"
echo "1. 快速部署（使用默认配置）"
echo "2. 自定义部署（手动配置后端地址）"
echo "3. 仅构建镜像"
echo "4. 停止并清理"
echo ""

read -p "请选择部署模式 (1/2/3/4): " deploy_mode

case $deploy_mode in
    1)
        echo ""
        echo -e "${BLUE}>>> 快速部署模式${NC}"
        
        # 检查 .env.production
        if [ ! -f ".env.production" ]; then
            echo -e "${YELLOW}⚠️  未找到 .env.production，将使用默认配置${NC}"
            cat > .env.production << EOF
EXPO_PUBLIC_BACKEND_BASE_URL=http://host.docker.internal:8081
EOF
        fi
        
        # 构建并启动
        echo -e "${BLUE}>>> 构建 Docker 镜像...${NC}"
        docker-compose build
        
        echo -e "${BLUE}>>> 启动容器...${NC}"
        docker-compose up -d
        
        echo ""
        echo -e "${GREEN}✅ 部署成功！${NC}"
        echo -e "${YELLOW}📝 访问地址：http://localhost${NC}"
        echo -e "${YELLOW}📝 查看日志：docker-compose logs -f${NC}"
        ;;
        
    2)
        echo ""
        echo -e "${BLUE}>>> 自定义部署模式${NC}"
        
        read -p "请输入后端 API 地址 (例如：http://host.docker.internal:8081): " backend_url
        
        # 创建配置文件
        cat > .env.production << EOF
EXPO_PUBLIC_BACKEND_BASE_URL=$backend_url
EOF
        echo -e "${GREEN}✅ 配置文件已创建${NC}"
        
        # 构建并启动
        echo -e "${BLUE}>>> 构建 Docker 镜像...${NC}"
        docker-compose build
        
        echo -e "${BLUE}>>> 启动容器...${NC}"
        docker-compose up -d
        
        echo ""
        echo -e "${GREEN}✅ 部署成功！${NC}"
        echo -e "${YELLOW}📝 访问地址：http://localhost${NC}"
        ;;
        
    3)
        echo ""
        echo -e "${BLUE}>>> 仅构建镜像${NC}"
        
        read -p "请输入镜像名称 (默认：expo-frontend): " image_name
        image_name=${image_name:-expo-frontend}
        
        echo -e "${BLUE}>>> 构建镜像 $image_name ...${NC}"
        docker build -t $image_name .
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ 镜像构建成功${NC}"
            echo -e "${YELLOW}📝 运行命令：docker run -d -p 80:80 --name expo-frontend $image_name${NC}"
        else
            echo -e "${RED}❌ 镜像构建失败${NC}"
            exit 1
        fi
        ;;
        
    4)
        echo ""
        echo -e "${BLUE}>>> 停止并清理${NC}"
        
        echo -e "${YELLOW}⚠️  此操作将停止并删除所有容器${NC}"
        read -p "确认继续？(y/n): " confirm
        
        if [ "$confirm" = "y" ]; then
            docker-compose down
            
            read -p "是否同时删除镜像？(y/n): " remove_image
            if [ "$remove_image" = "y" ]; then
                docker rmi $(docker images | grep expo-frontend | awk '{print $1}')
            fi
            
            echo -e "${GREEN}✅ 清理完成${NC}"
        else
            echo -e "${YELLOW}⚠️  操作已取消${NC}"
        fi
        ;;
        
    *)
        echo -e "${RED}❌ 无效的选择${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}🎉 部署完成！${NC}"
echo ""
echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}   常用运维命令                              ${NC}"
echo -e "${BLUE}============================================${NC}"
echo "查看状态：docker ps"
echo "查看日志：docker-compose logs -f"
echo "重启服务：docker-compose restart"
echo "停止服务：docker-compose down"
echo -e "${BLUE}============================================${NC}"
