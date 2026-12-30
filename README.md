# C++ 期末练习平台

一个零依赖、可本地运行的开源学习平台，包含：

- 2007-2022 年 C++ 期末试卷题库，支持精选与完整题库切换
- 选择题、多选题、填空题、程序输出题自动判题
- C++17 在线编译、自由运行和测试点评测
- 按章节与具体知识点组织的背诵卡片
- 独立的易混易错概念判断题模块
- 错题本、掌握状态和练习统计
- 考点频次分析报告与 Excel 矩阵下载

## 快速开始

### 环境要求

1. Node.js 18 或更高版本
2. 支持 C++17 的 `g++`

项目没有 npm 第三方依赖，不需要执行 `npm install`。

### Windows

双击 `start.bat`，脚本会启动本地服务并打开浏览器。

也可以在 PowerShell 中运行：

```powershell
node server.js
```

然后访问 <http://127.0.0.1:4173>。

如果你已经安装 npm，也可以改用 `npm start`。

### macOS

```bash
xcode-select --install
./start.sh
```

### Linux

```bash
sudo apt install nodejs g++
./start.sh
```

如果系统没有为 `start.sh` 保留执行权限，可运行：

```bash
sh start.sh
```

### Docker

```bash
docker compose up --build
```

访问 <http://127.0.0.1:4173>。Docker 镜像已包含 `g++`。

## 配置

可通过环境变量修改运行参数：

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | 监听地址 |
| `PORT` | `4173` | HTTP 端口 |
| `CPP_COMPILER` | `g++` | C++ 编译器命令或绝对路径 |

例如：

```powershell
$env:CPP_COMPILER = "C:\mingw64\bin\g++.exe"
$env:PORT = "8080"
npm start
```

## 测试

快速数据校验：

```bash
npm test
```

完整校验会编译并运行所有参考程序：

```bash
npm run verify
```

## API

| 路径 | 方法 | 作用 |
| --- | --- | --- |
| `/api/health` | GET | 服务、题库和编译器状态 |
| `/api/questions` | GET | 获取公开题库 |
| `/api/submit` | POST | 客观题判题 |
| `/api/run` | POST | 编译并运行编程题 |

## 项目结构

```text
.
├── data/                      题库与分析数据
├── public/                    页面、脚本、样式与下载资料
├── tests/                     数据完整性测试
├── server.js                  零依赖 HTTP 服务与判题接口
├── start-practice-platform.ps1
├── start.sh
├── Dockerfile
└── docker-compose.yml
```

## 开源许可与数据说明

软件源代码采用 [MIT License](LICENSE)。

课程试卷、答案、PPT 衍生内容、报告和题库中的教育资料可能另有版权。它们不因软件采用 MIT License 而自动改变原权利状态。分享或部署前请阅读 [DATA-NOTICE.md](DATA-NOTICE.md)，并确认你拥有相应使用与传播权限。

## 安全提示

在线判题会编译和运行用户提交的 C++ 源码。当前实现适合个人电脑、教室或受信任用户环境；它不是面向开放互联网的强安全沙箱。

不要把服务直接暴露到公网。若需要公开部署，应将编译器隔离到独立、限权、限资源、断网的执行服务，并增加鉴权、限流、审计和持久化任务队列。

安全问题请参阅 [SECURITY.md](SECURITY.md)。

## 参与贡献

提交问题、修正题目或新增功能前，请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

