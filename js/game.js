// 游戏核心逻辑类
class Game {
    constructor() {
        // 游戏状态
        this.state = 'loading'; // loading, menu, playing, paused, gameOver, levelComplete
        this.currentLevel = 1;
        this.score = 0;
        this.money = 0;
        this.timeRemaining = 60;
        this.targetScore = 1000;
        this.levelStartScore = 0; // 记录关卡开始时的分数，用于重试
        this.lastEarnedMoney = 0; // 记录上一次获得的金币数

        // 游戏对象
        this.canvas = null;
        this.ctx = null;
        this.player = null;
        this.items = [];
        this.background = null;

        // 游戏系统
        this.physics = new PhysicsEngine();
        this.storage = new GameStorage();
        this.config = new GameConfig();
        this.itemFactory = new ItemFactory();
        this.uiManager = new UIManager();
        this.particleSystem = new ParticleSystem();

        // 游戏循环
        this.lastTime = 0;
        this.gameLoop = null;
        this.isPaused = false;

        // 统计数据
        this.statistics = {
            itemsCaught: 0,
            totalValue: 0,
            timeBonus: 0,
            perfectRounds: 0
        };

        // 标记为未初始化
        this.initialized = false;
    }

    // 初始化游戏
    async initialize() {
        try {
            console.log('开始初始化游戏...');

            // 更新加载进度
            this.updateLoadingProgress(10, '初始化画布...');
            await this.delay(100);
            this.initializeCanvas();

            this.updateLoadingProgress(30, '加载游戏数据...');
            await this.delay(100);
            this.loadGameData();

            this.updateLoadingProgress(50, '初始化音频...');
            await this.delay(100);
            await this.initializeAudio();

            this.updateLoadingProgress(70, '创建游戏对象...');
            await this.delay(100);
            this.createGameObjects();

            this.updateLoadingProgress(90, '设置事件监听...');
            await this.delay(100);
            this.setupEventListeners();

            this.updateLoadingProgress(100, '加载完成!');
            await this.delay(500);

            // 立即隐藏加载界面
            this.hideLoadingScreen();

            // 启动游戏循环
            this.startGameLoop();

            // 显示主菜单
            setTimeout(() => {
                console.log('显示主菜单');
                this.setState('menu');
                this.uiManager.showScreen('mainMenu');
            }, 1000);

            // 标记初始化完成
            this.initialized = true;

        } catch (error) {
            console.error('游戏初始化失败:', error);
            this.showError('游戏初始化失败，请刷新页面重试');
        }
    }

    // 延时函数
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 初始化画布
    initializeCanvas() {
        this.canvas = Utils.$('#gameCanvas');
        if (!this.canvas) {
            throw new Error('找不到游戏画布');
        }

        this.ctx = this.canvas.getContext('2d');
        this.setupCanvasSettings();
    }

    // 设置画布设置
    setupCanvasSettings() {
        // 设置画布大小
        const config = this.config.gameSettings.canvas;
        this.canvas.width = config.width;
        this.canvas.height = config.height;

        // 优化画布渲染
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';

        // 设置默认字体
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
    }

    // 加载游戏数据
    loadGameData() {
        const playerData = this.storage.getPlayerData();
        const settings = this.storage.getSettings();

        // 应用设置
        this.applySettings(settings);

        // 更新UI
        this.uiManager.updateUpgradeUI();
    }

    // 初始化音频
    async initializeAudio() {
        try {
            window.audioManager = new AudioManager();

            // 等待音频初始化完成
            await new Promise(resolve => setTimeout(resolve, 500));

            // 应用音频设置
            const settings = this.storage.getSettings();
            window.audioManager.setSoundEnabled(settings.soundEnabled);
            window.audioManager.setMusicEnabled(settings.musicEnabled);
            window.audioManager.setSoundVolume(settings.soundVolume || 0.7);
            window.audioManager.setMusicVolume(settings.musicVolume || 0.5);

            console.log('音频系统初始化完成');
        } catch (error) {
            console.warn('音频初始化失败，游戏将在静音模式下运行:', error);
        }
    }

    // 创建游戏对象
    createGameObjects() {
        const config = this.config.gameSettings;

        // 创建玩家
        this.player = new Player(config.player.startX, config.player.startY, config.player);
        this.player.game = this; // 添加对游戏实例的引用

        // 应用升级
        const playerData = this.storage.getPlayerData();
        this.player.setUpgrades(playerData.upgrades);

        // 创建背景
        this.createBackground();

        // 设置物理引擎边界
        this.physics.objects = [];
        this.physics.addObject(this.player.hook);
    }

    // 创建背景
    createBackground() {
        this.background = {
            sky: { start: '#87CEEB', end: '#4682B4' },
            ground: { start: '#8B4513', end: '#2F1B14' },
            underground: { start: '#2F1B14', end: '#1C1C1C' }
        };
    }

    // 设置事件监听器
    setupEventListeners() {
        // 窗口大小变化
        window.addEventListener('resize', () => this.handleResize());

        // 页面可见性变化
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            }
        });

        // 鼠标点击 - 用于恢复音频上下文
        document.addEventListener('click', () => {
            if (window.audioManager) {
                window.audioManager.initAfterUserInteraction();
            }
        }, { once: true });
    }

    // 启动游戏循环
    startGameLoop() {
        const gameLoop = (currentTime) => {
            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;

            this.update(deltaTime);
            this.draw();

            this.gameLoop = requestAnimationFrame(gameLoop);
        };

        this.gameLoop = requestAnimationFrame(gameLoop);
    }

    // 更新游戏
    update(deltaTime) {
        // 更新游戏定时器（仅在游戏中）
        if (this.state === 'playing' && !this.isPaused) {
            this.updateTimer(deltaTime);
        }

        // 更新游戏对象（包括摆动，在任何状态下都要更新）
        if (this.player) {
            this.updateGameObjects(deltaTime);
        }

        // 更新物理引擎
        if (this.state === 'playing' && !this.isPaused) {
            this.physics.update();
        }

        // 更新粒子系统
        this.particleSystem.update(deltaTime);

        // 检查游戏状态（仅在游戏中）
        if (this.state === 'playing' && !this.isPaused) {
            this.checkGameConditions();
            this.updateUI();
        }
    }

    // 更新游戏定时器
    updateTimer(deltaTime) {
        this.timeRemaining -= deltaTime / 1000;

        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.endLevel(false);
        }
    }

    // 更新游戏对象
    updateGameObjects(deltaTime) {
        // 更新玩家
        this.player.update(deltaTime);

        // 更新物品
        this.items.forEach(item => item.update(deltaTime));

        // 移除已收集的物品
        this.items = this.items.filter(item => !item.collected);
    }

    // 检查游戏条件
    checkGameConditions() {
        // 检查是否达到目标分数
        if (this.score >= this.targetScore) {
            this.endLevel(true);
        }

        // 检查是否需要生成新物品
        if (this.items.length < 30) {
            this.spawnRandomItem();
        }
    }

    // 更新UI
    updateUI() {
        const progress = Math.min(this.score / this.targetScore, 1);

        this.uiManager.updateHUD({
            level: this.currentLevel,
            score: this.score,
            money: this.money,
            target: this.targetScore,
            timeRemaining: this.timeRemaining,
            progress: progress
        });
    }

    // 绘制游戏
    draw() {
        // 清空画布
        this.clearCanvas();

        // 绘制背景
        this.drawBackground();

        // 绘制物品
        this.items.forEach(item => item.draw(this.ctx));

        // 绘制玩家
        this.player.draw(this.ctx);

        // 绘制粒子效果
        this.particleSystem.draw(this.ctx);

        // 绘制调试信息
        if (this.config.gameSettings.debug) {
            this.drawDebugInfo();
        }
    }

    // 清空画布
    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 绘制背景
    drawBackground() {
        const { width, height } = this.canvas;

        // 绘制天空
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, height * 0.4);
        skyGradient.addColorStop(0, this.background.sky.start);
        skyGradient.addColorStop(1, this.background.sky.end);

        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, width, height * 0.4);

        // 绘制地面
        const groundGradient = this.ctx.createLinearGradient(0, height * 0.4, 0, height);
        groundGradient.addColorStop(0, this.background.ground.start);
        groundGradient.addColorStop(1, this.background.ground.end);

        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(0, height * 0.4, width, height * 0.6);

        // 绘制地面装饰
        this.drawGroundDecorations();
    }

    // 绘制地面装饰
    drawGroundDecorations() {
        const { width, height } = this.canvas;
        const groundY = height * 0.4;

        // 绘制草地
        this.ctx.fillStyle = '#228B22';
        this.ctx.fillRect(0, groundY, width, 10);

        // 绘制一些石头
        this.ctx.fillStyle = '#696969';
        for (let i = 0; i < 5; i++) {
            const x = (i + 1) * (width / 6);
            const y = groundY + 5;
            Utils.drawCircle(this.ctx, x, y, 3, '#696969');
        }
    }

    // 绘制调试信息
    drawDebugInfo() {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '12px monospace';

        const info = [
            `FPS: ${(1000 / (performance.now() - this.lastTime)).toFixed(1)}`,
            `Items: ${this.items.length}`,
            `Particles: ${this.particleSystem.getParticleCount()}`,
            `Player State: ${this.player.state}`,
            `Hook State: ${this.player.hook.state}`
        ];

        info.forEach((text, index) => {
            this.ctx.fillText(text, 10, 10 + index * 15);
        });
    }

    // 开始关卡
    startLevel(levelId) {
        this.currentLevel = levelId;
        this.setState('playing');

        // 获取关卡配置
        const levelConfig = this.config.getLevelConfig(levelId);
        if (!levelConfig) {
            console.error(`关卡 ${levelId} 配置未找到`);
            return;
        }

        // 设置关卡参数 - 修复时间重置问题
        this.targetScore = levelConfig.target;
        this.timeRemaining = 60; // 固定60秒，不使用配置中的时间

        // 分数传递逻辑：
        // - 第一关：重置分数为0
        // - 其他关卡：保持当前分数作为起始分数
        if (levelId === 1) {
            this.score = 0; // 第一关重置分数
            console.log(`🎮 开始第一关，分数重置为0`);
        } else {
            console.log(`🎮 开始关卡 ${levelId}，保持当前分数: ${this.score}`);
        }

        // 记录本关开始时的分数，用于重试
        this.levelStartScore = this.score;

        // 每关开始时重置上次获得的金币数为0
        this.lastEarnedMoney = 0;

        // 重置玩家
        this.player.reset();

        // 清除现有物品
        this.items = [];

        // 生成关卡物品
        this.generateLevelItems(levelConfig);

        // 播放游戏音乐
        if (window.audioManager) {
            window.audioManager.playMusic('game_music');
        }

        // 显示关卡开始消息
        this.showMessage(`关卡 ${levelId}: ${levelConfig.name}`);
        console.log(`🎮 关卡 ${levelId} 开始，时间: 60秒，起始分数: ${this.score}`);
    }

    // 生成关卡物品
    generateLevelItems(levelConfig) {
        const bounds = {
            minX: 50,
            maxX: this.canvas.width - 50,
            minY: this.canvas.height * 0.5,
            maxY: this.canvas.height - 50
        };

        const itemCount = 40;
        const newItems = this.itemFactory.generateItems(
            itemCount,
            bounds,
            levelConfig.itemDistribution
        );

        newItems.forEach(item => {
            this.items.push(item);
            this.physics.addObject(item);
        });
    }

    // 生成随机物品
    spawnRandomItem() {
        const levelConfig = this.config.getLevelConfig(this.currentLevel);
        if (!levelConfig) return;

        const x = Utils.randomBetween(50, this.canvas.width - 50);
        const y = Utils.randomBetween(this.canvas.height * 0.6, this.canvas.height - 50);

        const item = this.itemFactory.generateRandomItem(x, y, levelConfig.itemDistribution);
        if (item) {
            this.items.push(item);
            this.physics.addObject(item);
        }
    }

    // 添加分数
    addScore(points) {
        this.score += points;
        this.statistics.totalValue += points;

        // 创建分数显示效果
        this.showFloatingText(`+${points}`, this.player.x, this.player.y - 30, '#FFD700');
    }

    // 添加金币
    addMoney(amount) {
        this.money += amount;
        this.storage.updateCoins(amount);
    }

    // 更新统计数据
    updateStatistics(item) {
        this.statistics.itemsCaught++;
        this.storage.updateStatistic('totalItemsCaught', 1);
        this.storage.updateStatistic('totalGoldCollected', item.value);

        if (item.type === 'diamond') {
            this.storage.updateStatistic('totalDiamondsFound', 1);
        }
    }

    // 结束关卡
    endLevel(success) {
        this.setState('levelComplete');

        // 计算时间奖励
        let timeBonus = 0;
        if (success) {
            timeBonus = Math.floor(this.timeRemaining * 10);
            this.addScore(timeBonus);
            this.statistics.timeBonus = timeBonus;
        }

        // 保存进度
        if (success) {
            this.storage.completeLevel(this.currentLevel, this.score, this.timeRemaining);
        }

        // 检查成就
        this.checkAchievements();

        // 显示结果界面
        this.showLevelResults(success, timeBonus);

        // 播放结果音效
        if (window.audioManager) {
            const sound = success ? 'level_complete' : 'level_fail';
            window.audioManager.playSound(sound);
        }
    }

    // 检查成就
    checkAchievements() {
        const stats = this.storage.getStatistics();
        const progress = this.storage.getProgress();
        const newAchievements = this.config.checkAchievements(stats, progress, this.storage);

        newAchievements.forEach(achievement => {
            this.showMessage(`🏆 获得成就: ${achievement.name}!`);
            if (window.audioManager) {
                window.audioManager.playSound('achievement');
            }
        });
    }

    // 显示关卡结果
    showLevelResults(success, timeBonus) {
        // 更新结果界面
        const resultTitle = Utils.$('#levelResult');
        const finalScore = Utils.$('#finalScore');
        const earnedMoney = Utils.$('#earnedMoney');
        const completionTime = Utils.$('#completionTime');
        const nextLevelBtn = Utils.$('#nextLevelBtn');

        if (resultTitle) {
            resultTitle.textContent = success ? '关卡完成!' : '关卡失败!';
        }

        if (finalScore) {
            finalScore.textContent = Utils.formatScore(this.score);
        }

        if (earnedMoney) {
            earnedMoney.textContent = Utils.formatScore(this.money);
        }

        if (completionTime) {
            const usedTime = 60 - this.timeRemaining; // 使用固定的60秒
            completionTime.textContent = Utils.formatTime(usedTime);
        }

        // 控制下一关按钮显示：只有成功完成关卡才显示下一关按钮
        if (nextLevelBtn) {
            if (success) {
                nextLevelBtn.style.display = 'inline-block';
                nextLevelBtn.textContent = '下一关';
                console.log('🎯 关卡成功，显示下一关按钮');
            } else {
                nextLevelBtn.style.display = 'none';
                console.log('❌ 关卡失败，隐藏下一关按钮');
            }
        }

        // 显示结果界面
        this.uiManager.showScreen('levelCompleteMenu');
    }

    // 下一关
    nextLevel() {
        const nextLevelId = this.currentLevel + 1;
        const nextLevelConfig = this.config.getLevelConfig(nextLevelId);

        if (nextLevelConfig) {
            // 进入下一关时，当前分数作为下一关的起始分数
            console.log(`🎯 进入关卡 ${nextLevelId}，当前分数 ${this.score} 将作为起始分数`);
            this.startLevel(nextLevelId);
        } else {
            // 游戏完成
            this.showMessage('🎉 恭喜完成所有关卡!');
            this.returnToMainMenu();
        }
    }

    // 重试关卡
    retryLevel() {
        // 恢复到关卡开始时的分数
        this.score = this.levelStartScore;

        // 重试时重置时间，恢复初始分数
        this.startLevel(this.currentLevel);
        console.log(`🔄 重试关卡 ${this.currentLevel}，时间重置为60秒，分数恢复为: ${this.levelStartScore}`);
    }

    // 返回主菜单
    returnToMainMenu() {
        this.setState('menu');
        this.stop();
    }

    // 暂停游戏
    pause() {
        this.isPaused = true;
        this.setState('paused');

        if (window.audioManager) {
            window.audioManager.pauseAudio();
        }
    }

    // 恢复游戏
    resume() {
        this.isPaused = false;
        this.setState('playing');

        if (window.audioManager) {
            window.audioManager.resumeAudio();
        }
    }

    // 停止游戏
    stop() {
        this.setState('menu');
        this.isPaused = false;

        // 清理游戏状态
        this.items = [];
        this.physics.objects = [this.player.hook];
        this.particleSystem.clear();

        // 停止音乐
        if (window.audioManager) {
            window.audioManager.stopMusic();
            window.audioManager.playMusic('menu_music');
        }
    }

    // 重新开始
    restart() {
        // 重新开始时重置时间
        this.startLevel(this.currentLevel);
        console.log(`🔄 重新开始关卡 ${this.currentLevel}，时间重置为60秒`);
    }

    // 设置游戏状态
    setState(newState) {
        this.state = newState;
        console.log(`游戏状态变更为: ${newState}`);
    }

    // 显示消息
    showMessage(message, duration = 2000) {
        if (this.uiManager) {
            this.uiManager.showNotification(message, 'info', duration);
        }
    }

    // 显示浮动文字
    showFloatingText(text, x, y, color = '#FFFFFF') {
        // 创建浮动文字粒子
        const particle = {
            x, y,
            vx: 0,
            vy: -2,
            life: 60,
            maxLife: 60,
            text,
            color,
            update() {
                this.y += this.vy;
                this.life--;
            },
            draw(ctx) {
                const alpha = this.life / this.maxLife;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = this.color;
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(this.text, this.x, this.y);
                ctx.restore();
            },
            isDead() {
                return this.life <= 0;
            }
        };

        this.particleSystem.addParticle(particle);
    }

    // 更新加载进度
    updateLoadingProgress(progress, text) {
        try {
            // 直接操作DOM元素
            const progressElement = document.getElementById('loadingProgress');
            const textElement = document.getElementById('loadingText');

            if (progressElement) {
                progressElement.style.width = `${progress}%`;
            }

            if (textElement && text) {
                textElement.textContent = text;
            }

            // 如果UI管理器已初始化，也通过它更新
            if (this.uiManager && this.uiManager.updateLoadingProgress) {
                this.uiManager.updateLoadingProgress(progress, text);
            }
        } catch (error) {
            console.warn('更新加载进度失败:', error);
        }
    }

    // 隐藏加载界面
    hideLoadingScreen() {
        try {
            console.log('隐藏加载界面');

            // 直接操作DOM隐藏加载界面
            const loadingScreen = document.getElementById('loadingScreen');
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
                loadingScreen.style.display = 'none'; // 确保隐藏
            }

            // 如果UI管理器已初始化，也通过它更新
            if (this.uiManager) {
                this.uiManager.currentScreen = 'hidden'; // 重置当前屏幕状态
            }
        } catch (error) {
            console.warn('隐藏加载界面失败:', error);
        }
    }

    // 应用设置
    applySettings(settings) {
        // 应用画质设置
        switch (settings.quality) {
            case 'low':
                this.ctx.imageSmoothingEnabled = false;
                break;
            case 'medium':
                this.ctx.imageSmoothingEnabled = true;
                this.ctx.imageSmoothingQuality = 'medium';
                break;
            case 'high':
                this.ctx.imageSmoothingEnabled = true;
                this.ctx.imageSmoothingQuality = 'high';
                break;
        }
    }

    // 处理窗口大小变化
    handleResize() {
        // 重新计算画布大小
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();

        // 保持宽高比
        const aspectRatio = 800 / 600;
        let newWidth = rect.width;
        let newHeight = newWidth / aspectRatio;

        if (newHeight > rect.height) {
            newHeight = rect.height;
            newWidth = newHeight * aspectRatio;
        }

        // 设置画布显示尺寸
        this.canvas.style.width = `${newWidth}px`;
        this.canvas.style.height = `${newHeight}px`;
    }

    // 显示错误
    showError(message) {
        console.error(message);
        if (this.uiManager) {
            this.uiManager.showNotification(message, 'error', 5000);
        }
    }

    // 清理资源
    dispose() {
        // 停止游戏循环
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
        }

        // 清理音频
        if (window.audioManager) {
            window.audioManager.dispose();
        }

        // 清理UI
        if (this.uiManager) {
            this.uiManager.dispose();
        }

        // 清理其他资源
        this.items = [];
        this.physics.objects = [];
        this.particleSystem.clear();
    }
}

// 导出游戏类
window.Game = Game;