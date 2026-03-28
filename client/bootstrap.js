#!/usr/bin/env node

/**
 * 项目启动类
 * 类似于 Java Spring Boot 的启动方式
 * 
 * 使用方法:
 *   npm run bootstrap
 *   或
 *   node bootstrap.js
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// 配置项
const CONFIG = {
  // 默认端口
  port: process.env.PORT || 8082,
  // 是否使用离线模式
  offline: true,
  // 是否开启 web
  web: true,
  // 是否清除缓存
  clearCache: false,
};

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

class Application {
  constructor(config) {
    this.config = config;
    this.projectRoot = path.resolve(__dirname);
  }

  // 打印横幅
  printBanner() {
    console.log(colors.cyan);
    console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║          🚀 Expo 项目启动类                            ║
║                                                        ║
║     类似于 Java Spring Boot 的启动方式                 ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
    `);
    console.log(colors.reset);
  }

  // 检查环境
  checkEnvironment() {
    console.log(colors.blue + '📋 检查环境...' + colors.reset);
    
    try {
      // 检查 Node.js 版本
      const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
      console.log(`  ✓ Node.js: ${colors.green}${nodeVersion}${colors.reset}`);
      
      // 检查 pnpm
      try {
        const pnpmVersion = execSync('pnpm --version', { encoding: 'utf-8' }).trim();
        console.log(`  ✓ pnpm: ${colors.green}${pnpmVersion}${colors.reset}`);
      } catch (error) {
        console.log(`  ⚠ pnpm: ${colors.yellow}未安装，将使用 npx${colors.reset}`);
      }
      
      // 检查 package.json
      if (fs.existsSync(path.join(this.projectRoot, 'package.json'))) {
        console.log(`  ✓ package.json: ${colors.green}存在${colors.reset}`);
      } else {
        throw new Error('package.json 不存在');
      }
      
      console.log(colors.green + '✓ 环境检查完成\n' + colors.reset);
      return true;
    } catch (error) {
      console.log(colors.red + '✗ 环境检查失败:' + error.message + colors.reset);
      return false;
    }
  }

  // 构建启动命令
  buildCommand() {
    let command = '';
    
    // 检测包管理器
    const hasPnpm = this.commandExists('pnpm');
    const hasYarn = this.commandExists('yarn');
    
    if (hasPnpm) {
      command = 'pnpm start';
    } else if (hasYarn) {
      command = 'yarn start';
    } else {
      command = 'npx expo start';
    }
    
    // 添加参数
    const args = [];
    if (this.config.web) args.push('--web');
    if (this.config.offline) args.push('--offline');
    if (this.config.clearCache) args.push('--clear');
    args.push(`--port ${this.config.port}`);
    
    command += ' ' + args.join(' ');
    
    return command;
  }

  // 检查命令是否存在
  commandExists(cmd) {
    try {
      execSync(cmd + ' --version', { stdio: 'ignore' });
      return true;
    } catch (error) {
      return false;
    }
  }

  // 启动应用
  start() {
    this.printBanner();
    
    if (!this.checkEnvironment()) {
      process.exit(1);
    }
    
    const command = this.buildCommand();
    
    console.log(colors.magenta + '⚙️  启动配置:' + colors.reset);
    console.log(`  - 端口：${colors.green}${this.config.port}${colors.reset}`);
    console.log(`  - 离线模式：${colors.green}${this.config.offline ? '是' : '否'}${colors.reset}`);
    console.log(`  - Web 预览：${colors.green}${this.config.web ? '是' : '否'}${colors.reset}`);
    console.log(`  - 清除缓存：${colors.green}${this.config.clearCache ? '是' : '否'}${colors.reset}`);
    console.log();
    
    console.log(colors.yellow + '🚀 正在启动 Expo 开发服务器...' + colors.reset);
    console.log(colors.dim + `执行命令：${command}\n` + colors.reset);
    
    try {
      // 执行启动命令
      execSync(command, {
        stdio: 'inherit',
        cwd: this.projectRoot,
        env: { ...process.env }
      });
    } catch (error) {
      console.log(colors.red + '\n✗ 启动失败:' + error.message + colors.reset);
      process.exit(1);
    }
  }
}

// 主函数 - 类似于 Java 的 main 方法
function main() {
  const app = new Application(CONFIG);
  app.start();
}

// 启动应用
main();
