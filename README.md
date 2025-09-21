# 🎮 黄金挖矿游戏 (Golden Mining Game)

一款基于HTML5 Canvas开发的经典挖矿主题H5游戏，完全使用原生JavaScript实现，无第三方依赖。

![游戏截图](https://img.shields.io/badge/Status-Ready%20to%20Play-green?style=for-the-badge)
![技术栈](https://img.shields.io/badge/Tech-HTML5%20%7C%20Canvas%20%7C%20JavaScript-blue?style=for-the-badge)
![兼容性](https://img.shields.io/badge/Compatible-Mobile%20%7C%20Desktop-orange?style=for-the-badge)

## 🚀 快速开始

**直接运行：** 打开 `game.html` 即可开始游戏！

```bash
# 克隆项目
git clone https://github.com/hornsey/GoldenGame.git

# 进入目录
cd GoldenGame

# 使用浏览器打开
open game.html  # macOS
start game.html # Windows
```

## 🎯 游戏特色

### 🎮 核心玩法
- **摆动机制**：钩子左右摆动，掌握最佳发射时机
- **物理模拟**：真实的重力、碰撞和拖拽效果
- **策略挖掘**：选择最有价值的目标，避开无用石头

### 💎 丰富内容
- **9种物品**：黄金(3种)、钻石、石头、骨头、炸药、宝箱、神秘袋
- **5个关卡**：循序渐进的难度设计，每关不同的挑战
- **升级系统**：4种属性升级（钩子力量、绳索速度、炸药威力、幸运值）
- **成就系统**：8种不同类型的成就等你解锁

### 🔊 视听体验
- **动态音效**：程序生成的游戏音效和背景音乐
- **粒子特效**：丰富的视觉反馈和动画效果
- **响应式UI**：完美适配手机和电脑

## 📱 兼容性

- ✅ **桌面浏览器**：Chrome 60+, Firefox 55+, Safari 11+, Edge 79+
- ✅ **移动浏览器**：iOS Safari, Android Chrome
- ✅ **触摸控制**：完整的移动端操作优化

## 🛠️ 技术架构

### 前端技术
- **HTML5 Canvas**：高性能2D渲染
- **原生JavaScript (ES6+)**：无依赖，纯原生实现
- **Web Audio API**：动态音效生成
- **CSS3**：现代化UI和动画

### 代码结构
```
GoldenGame/
├── game.html              # 🎮 游戏主页面
├── css/
│   ├── style.css          # 主样式文件
│   └── responsive.css     # 响应式设计
├── js/
│   ├── utils.js           # 工具函数库
│   ├── physics.js         # 物理引擎
│   ├── items.js           # 游戏物品系统
│   ├── player.js          # 玩家控制
│   ├── audio.js           # 音效管理
│   ├── ui.js              # 用户界面
│   ├── storage.js         # 数据存储
│   ├── game.js            # 游戏核心逻辑
│   └── main-simple.js     # 主入口文件
└── 挖矿游戏概要设计文档.md  # 📋 完整设计文档
```

## 🎯 游戏玩法

### 基础操作
1. **发射钩子**：点击屏幕或按空格键
2. **抓取物品**：钩子碰到物品会自动抓取
3. **获得分数**：不同物品有不同价值
4. **达成目标**：在时间内达到目标分数过关

### 物品价值
| 物品 | 价值 | 特性 |
|------|------|------|
| 🥇 小金块 | 50分 | 常见，体积小 |
| 🥇 中金块 | 150分 | 中等价值 |
| 🥇 大金块 | 300分 | 高价值，重量大 |
| 💎 钻石 | 500分 | 极高价值，有光效 |
| 🪨 石头 | 5分 | 价值很低 |
| 🦴 骨头 | 10分 | 轻但价值低 |
| 💣 炸药 | 0分 | 可炸毁周围物品 |
| 📦 宝箱 | 1000分 | 最高价值 |
| 🎒 神秘袋 | 随机 | 神秘奖励 |

### 升级系统
- **钩子力量**：提升抓取重物能力
- **绳索速度**：增加移动和收回速度
- **炸药威力**：扩大爆炸范围
- **幸运值**：提升稀有物品出现率

## 🏆 成就系统

- 🥇 **初次收获**：获得第一块黄金
- 💎 **钻石猎人**：累计获得10颗钻石
- 🏆 **黄金收藏家**：累计收集1000金币
- ⭐ **完美表现**：一轮游戏完美完成
- ⚡ **速度恶魔**：30秒内完成关卡
- 📦 **宝藏大师**：开启10个宝箱
- 💣 **爆破专家**：使用炸药50次
- 👑 **关卡大师**：完成所有关卡

## 🔧 开发特性

### 调试工具
在浏览器控制台使用以下命令：
```javascript
// 基础调试
debug.getGame()          // 获取游戏实例
debug.addScore(1000)     // 添加分数
debug.addMoney(500)      // 添加金币

// 关卡控制
debug.setLevel(3)        // 跳转到指定关卡
debug.showAllItems()     // 显示所有物品类型
debug.clearItems()       // 清除所有物品

// 音效测试
debug.listSounds()       // 列出所有音效
debug.playSound('coin')  // 播放指定音效

// 显示控制
debug.toggleDebug()      // 切换调试信息显示
```

### 数据存储
- 游戏进度自动保存到浏览器LocalStorage
- 包含升级、成就、最佳分数等数据
- 支持数据导入导出功能

## 🚀 部署说明

### 本地运行
1. 下载所有文件到本地目录
2. 使用现代浏览器打开 `game.html`
3. 开始游戏！

### 服务器部署
1. 上传所有文件到Web服务器
2. 确保MIME类型配置正确
3. 通过HTTP/HTTPS访问

### GitHub Pages部署
1. Fork本仓库
2. 在Settings中启用GitHub Pages
3. 选择main分支作为源
4. 通过提供的URL访问

## 📋 开发计划

### v1.0 ✅ (当前版本)
- [x] 基础游戏功能
- [x] 物理引擎
- [x] 音效系统
- [x] 升级系统
- [x] 成就系统

### v1.1 🔄 (计划中)
- [ ] 更多关卡和物品
- [ ] 多语言支持
- [ ] 游戏主题切换
- [ ] 性能优化

### v2.0 🎯 (未来版本)
- [ ] 多人模式
- [ ] 排行榜系统
- [ ] 社交分享功能
- [ ] PWA支持

## 🤝 贡献指南

欢迎提交Issues和Pull Requests！

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📄 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系方式

- **GitHub**: [@hornsey](https://github.com/hornsey)
- **项目链接**: [https://github.com/hornsey/GoldenGame](https://github.com/hornsey/GoldenGame)

---

⭐ 如果这个项目对您有帮助，请给它一个星标！

🎮 **现在就开始挖矿之旅吧！** 💰