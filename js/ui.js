// 用户界面和HUD管理系统
class UIManager {
    constructor() {
        this.elements = new Map();
        this.animations = [];
        this.notifications = [];
        this.tooltips = [];

        // UI状态
        this.currentScreen = 'loadingScreen';
        this.isTransitioning = false;

        // 初始化UI元素
        this.initializeElements();
        this.setupEventListeners();
    }

    // 初始化UI元素
    initializeElements() {
        try {
            // 获取所有UI元素
            this.elements.set('mainMenu', Utils.$('#mainMenu'));
            this.elements.set('gameScreen', Utils.$('#gameScreen'));
            this.elements.set('pauseMenu', Utils.$('#pauseMenu'));
            this.elements.set('levelCompleteMenu', Utils.$('#levelCompleteMenu'));
            this.elements.set('shopMenu', Utils.$('#shopMenu'));
            this.elements.set('settingsMenu', Utils.$('#settingsMenu'));
            this.elements.set('loadingScreen', Utils.$('#loadingScreen'));

            // HUD元素
            this.elements.set('currentLevel', Utils.$('#currentLevel'));
            this.elements.set('currentScore', Utils.$('#currentScore'));
            this.elements.set('currentMoney', Utils.$('#currentMoney'));
            this.elements.set('targetScore', Utils.$('#targetScore'));
            this.elements.set('remainingTime', Utils.$('#remainingTime'));
            this.elements.set('progressFill', Utils.$('#progressFill'));

            // 按钮元素
            this.elements.set('startGameBtn', Utils.$('#startGameBtn'));
            this.elements.set('pauseBtn', Utils.$('#pauseBtn'));
            this.elements.set('resumeBtn', Utils.$('#resumeBtn'));
            this.elements.set('shopBtn', Utils.$('#shopBtn'));
            this.elements.set('settingsBtn', Utils.$('#settingsBtn'));

            // 加载进度
            this.elements.set('loadingProgress', Utils.$('#loadingProgress'));
            this.elements.set('loadingText', Utils.$('#loadingText'));

            console.log('UI元素初始化完成');
        } catch (error) {
            console.error('UI元素初始化失败:', error);
        }
    }

    // 设置事件监听器
    setupEventListeners() {
        // 主菜单按钮
        this.addButtonListener('startGameBtn', () => this.startGame());
        this.addButtonListener('shopBtn', () => this.showScreen('shopMenu'));
        this.addButtonListener('settingsBtn', () => this.showScreen('settingsMenu'));
        this.addButtonListener('achievementsBtn', () => this.showAchievements());
        this.addButtonListener('helpBtn', () => this.showHelp());

        // 游戏按钮
        this.addButtonListener('pauseBtn', () => this.pauseGame());
        this.addButtonListener('resumeBtn', () => this.resumeGame());
        this.addButtonListener('restartBtn', () => this.restartGame());
        this.addButtonListener('mainMenuBtn', () => this.returnToMainMenu());

        // 关卡完成按钮
        this.addButtonListener('nextLevelBtn', () => this.nextLevel());
        this.addButtonListener('retryLevelBtn', () => this.retryLevel());
        this.addButtonListener('backToMainBtn', () => this.returnToMainMenu());

        // 商店按钮
        this.addUpgradeListeners();

        // 设置按钮
        this.addSettingListeners();

        // 关闭按钮
        this.addButtonListener('closeShopBtn', () => this.returnToMainMenu());
        this.addButtonListener('closeSettingsBtn', () => this.returnToMainMenu());

        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    // 添加按钮监听器
    addButtonListener(elementId, callback) {
        const element = this.elements.get(elementId) || Utils.$(`#${elementId}`);
        if (element) {
            element.addEventListener('click', (e) => {
                e.preventDefault();
                this.playUISound('click');
                callback();
            });

            // 添加悬停效果
            element.addEventListener('mouseenter', () => {
                this.playUISound('hover');
            });
        }
    }

    // 添加升级按钮监听器
    addUpgradeListeners() {
        const upgrades = ['HookPower', 'RopeSpeed', 'Dynamite', 'Luck'];

        upgrades.forEach(upgrade => {
            const btnId = `upgrade${upgrade}`;
            const element = Utils.$(`#${btnId}`);
            if (element) {
                element.addEventListener('click', () => {
                    this.handleUpgrade(upgrade.toLowerCase());
                });
            }
        });
    }

    // 添加设置监听器
    addSettingListeners() {
        const soundToggle = Utils.$('#soundToggle');
        const musicToggle = Utils.$('#musicToggle');
        const qualitySelect = Utils.$('#qualitySelect');
        const controlSelect = Utils.$('#controlSelect');

        if (soundToggle) {
            soundToggle.addEventListener('change', (e) => {
                this.updateSetting('soundEnabled', e.target.checked);
            });
        }

        if (musicToggle) {
            musicToggle.addEventListener('change', (e) => {
                this.updateSetting('musicEnabled', e.target.checked);
            });
        }

        if (qualitySelect) {
            qualitySelect.addEventListener('change', (e) => {
                this.updateSetting('quality', e.target.value);
            });
        }

        if (controlSelect) {
            controlSelect.addEventListener('change', (e) => {
                this.updateSetting('controls', e.target.value);
            });
        }
    }

    // 处理键盘事件
    handleKeyDown(e) {
        switch (e.key) {
            case 'Escape':
                if (this.currentScreen === 'gameScreen') {
                    this.pauseGame();
                } else if (this.currentScreen !== 'mainMenu') {
                    this.returnToMainMenu();
                }
                break;
        }
    }

    // 显示屏幕
    showScreen(screenName) {
        if (this.isTransitioning) return;

        console.log(`显示屏幕: ${screenName}`);

        this.isTransitioning = true;

        try {
            // 特殊处理：如果当前是加载屏幕，确保隐藏它
            if (this.currentScreen === 'loadingScreen') {
                const loadingElement = this.elements.get('loadingScreen');
                if (loadingElement) {
                    loadingElement.classList.add('hidden');
                }
            }

            // 隐藏当前屏幕
            const currentElement = this.elements.get(this.currentScreen);
            if (currentElement) {
                currentElement.classList.add('hidden');
            }

            // 显示新屏幕
            const newElement = this.elements.get(screenName);
            if (newElement) {
                newElement.classList.remove('hidden');
            } else {
                console.warn(`找不到屏幕元素: ${screenName}`);
            }

            this.currentScreen = screenName;

            // 播放转场音效
            this.playUISound('menu_open');

        } catch (error) {
            console.error('显示屏幕失败:', error);
        }

        // 重置转场状态
        setTimeout(() => {
            this.isTransitioning = false;
        }, 300);
    }

    // 开始游戏
    startGame() {
        this.showScreen('gameScreen');
        if (window.game) {
            window.game.startLevel(1);
        }
    }

    // 暂停游戏
    pauseGame() {
        if (window.game) {
            window.game.pause();
        }
        this.showScreen('pauseMenu');
    }

    // 恢复游戏
    resumeGame() {
        if (window.game) {
            window.game.resume();
        }
        this.showScreen('gameScreen');
    }

    // 重新开始游戏
    restartGame() {
        if (window.game) {
            window.game.restart();
        }
        this.showScreen('gameScreen');
    }

    // 返回主菜单
    returnToMainMenu() {
        if (window.game) {
            window.game.stop();
        }
        this.showScreen('mainMenu');
    }

    // 下一关
    nextLevel() {
        if (window.game) {
            window.game.nextLevel();
        }
        this.showScreen('gameScreen');
    }

    // 重试关卡
    retryLevel() {
        if (window.game) {
            window.game.retryLevel();
        }
        this.showScreen('gameScreen');
    }

    // 更新HUD
    updateHUD(gameState) {
        this.updateLevel(gameState.level);
        this.updateScore(gameState.score);
        this.updateMoney(gameState.money);
        this.updateTarget(gameState.target);
        this.updateTime(gameState.timeRemaining);
        this.updateProgress(gameState.progress);
    }

    // 更新关卡显示
    updateLevel(level) {
        const element = this.elements.get('currentLevel');
        if (element) {
            element.textContent = level;
        }
    }

    // 更新分数显示
    updateScore(score) {
        const element = this.elements.get('currentScore');
        if (element) {
            this.animateNumberChange(element, score);
        }
    }

    // 更新金币显示
    updateMoney(money) {
        const element = this.elements.get('currentMoney');
        if (element) {
            this.animateNumberChange(element, money);
        }
    }

    // 更新目标显示
    updateTarget(target) {
        const element = this.elements.get('targetScore');
        if (element) {
            element.textContent = Utils.formatScore(target);
        }
    }

    // 更新时间显示
    updateTime(timeRemaining) {
        const element = this.elements.get('remainingTime');
        if (element) {
            element.textContent = Utils.formatTime(timeRemaining);

            // 时间不足时添加警告效果
            if (timeRemaining <= 10) {
                element.style.color = '#FF4500';
                element.style.animation = 'pulse 1s infinite';
            } else {
                element.style.color = '#FFFFFF';
                element.style.animation = 'none';
            }
        }
    }

    // 更新进度条
    updateProgress(progress) {
        const element = this.elements.get('progressFill');
        if (element) {
            element.style.width = `${Math.min(progress * 100, 100)}%`;
        }
    }

    // 数字变化动画
    animateNumberChange(element, newValue) {
        const currentValue = parseInt(element.textContent.replace(/,/g, '')) || 0;
        const difference = newValue - currentValue;

        if (difference === 0) return;

        const duration = 500;
        const steps = 20;
        const stepValue = difference / steps;
        const stepDuration = duration / steps;

        let step = 0;
        const interval = setInterval(() => {
            step++;
            const current = currentValue + stepValue * step;
            element.textContent = Utils.formatScore(Math.round(current));

            if (step >= steps) {
                clearInterval(interval);
                element.textContent = Utils.formatScore(newValue);
            }
        }, stepDuration);

        // 添加脉冲效果
        element.style.animation = 'bounce 0.5s ease';
        setTimeout(() => {
            element.style.animation = 'none';
        }, 500);
    }

    // 显示通知消息
    showNotification(message, type = 'info', duration = 3000) {
        const notification = this.createNotificationElement(message, type);
        document.body.appendChild(notification);

        // 添加到通知列表
        this.notifications.push(notification);

        // 显示动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // 自动移除
        setTimeout(() => {
            this.removeNotification(notification);
        }, duration);

        // 播放通知音效
        this.playUISound('notification');
    }

    // 创建通知元素
    createNotificationElement(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // 设置样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '5px',
            color: 'white',
            fontSize: '16px',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });

        // 根据类型设置背景色
        const colors = {
            info: '#2196F3',
            success: '#4CAF50',
            warning: '#FF9800',
            error: '#F44336'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // 添加关闭按钮
        const closeBtn = document.createElement('span');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            position: absolute;
            top: 5px;
            right: 10px;
            cursor: pointer;
            font-size: 20px;
            font-weight: bold;
        `;
        closeBtn.addEventListener('click', () => {
            this.removeNotification(notification);
        });
        notification.appendChild(closeBtn);

        return notification;
    }

    // 移除通知
    removeNotification(notification) {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
            const index = this.notifications.indexOf(notification);
            if (index > -1) {
                this.notifications.splice(index, 1);
            }
        }, 300);
    }

    // 显示工具提示
    showTooltip(element, text, position = 'top') {
        const tooltip = this.createTooltipElement(text, position);
        document.body.appendChild(tooltip);

        // 计算位置
        const rect = element.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();

        let left, top;

        switch (position) {
            case 'top':
                left = rect.left + rect.width / 2 - tooltipRect.width / 2;
                top = rect.top - tooltipRect.height - 10;
                break;
            case 'bottom':
                left = rect.left + rect.width / 2 - tooltipRect.width / 2;
                top = rect.bottom + 10;
                break;
            case 'left':
                left = rect.left - tooltipRect.width - 10;
                top = rect.top + rect.height / 2 - tooltipRect.height / 2;
                break;
            case 'right':
                left = rect.right + 10;
                top = rect.top + rect.height / 2 - tooltipRect.height / 2;
                break;
        }

        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;

        // 显示动画
        setTimeout(() => {
            tooltip.classList.add('show');
        }, 10);

        this.tooltips.push(tooltip);
        return tooltip;
    }

    // 创建工具提示元素
    createTooltipElement(text, position) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;

        Object.assign(tooltip.style, {
            position: 'absolute',
            padding: '8px 12px',
            background: 'rgba(0, 0, 0, 0.9)',
            color: 'white',
            borderRadius: '4px',
            fontSize: '12px',
            zIndex: '1001',
            opacity: '0',
            transition: 'opacity 0.3s ease',
            pointerEvents: 'none',
            maxWidth: '200px',
            wordWrap: 'break-word'
        });

        tooltip.classList.add('show');
        return tooltip;
    }

    // 隐藏所有工具提示
    hideTooltips() {
        this.tooltips.forEach(tooltip => {
            if (tooltip.parentNode) {
                tooltip.parentNode.removeChild(tooltip);
            }
        });
        this.tooltips = [];
    }

    // 更新加载进度
    updateLoadingProgress(progress, text) {
        const progressElement = this.elements.get('loadingProgress');
        const textElement = this.elements.get('loadingText');

        if (progressElement) {
            progressElement.style.width = `${progress}%`;
        }

        if (textElement && text) {
            textElement.textContent = text;
        }
    }

    // 处理升级
    handleUpgrade(upgradeType) {
        if (window.game && window.game.storage) {
            const config = window.game.config.getUpgradeConfig(upgradeType);
            const playerData = window.game.storage.getPlayerData();
            const currentLevel = playerData.upgrades[upgradeType];
            const cost = window.game.config.getUpgradeCost(upgradeType, currentLevel);

            if (cost && playerData.coins >= cost) {
                const success = window.game.storage.upgradeEquipment(upgradeType, cost);
                if (success) {
                    this.showNotification(`${config.name} 升级成功!`, 'success');
                    this.updateUpgradeUI();
                    this.playUISound('success');
                } else {
                    this.showNotification('升级失败!', 'error');
                    this.playUISound('error');
                }
            } else {
                this.showNotification('金币不足!', 'warning');
                this.playUISound('error');
            }
        }
    }

    // 更新升级UI
    updateUpgradeUI() {
        if (!window.game || !window.game.storage) return;

        const playerData = window.game.storage.getPlayerData();
        const upgrades = ['hookPower', 'ropeSpeed', 'dynamitePower', 'luck'];

        upgrades.forEach(upgrade => {
            const level = playerData.upgrades[upgrade];
            const levelElement = Utils.$(`#${upgrade}Level`);
            const buttonElement = Utils.$(`#upgrade${upgrade.charAt(0).toUpperCase() + upgrade.slice(1)}`);

            if (levelElement) {
                levelElement.textContent = level;
            }

            if (buttonElement) {
                const cost = window.game.config.getUpgradeCost(upgrade, level);
                if (cost) {
                    buttonElement.textContent = `升级 (${cost}金币)`;
                    buttonElement.disabled = playerData.coins < cost;
                } else {
                    buttonElement.textContent = '已满级';
                    buttonElement.disabled = true;
                }
            }
        });
    }

    // 更新设置
    updateSetting(key, value) {
        if (window.game && window.game.storage) {
            window.game.storage.updateSetting(key, value);

            // 应用设置
            if (window.audioManager) {
                switch (key) {
                    case 'soundEnabled':
                        window.audioManager.setSoundEnabled(value);
                        break;
                    case 'musicEnabled':
                        window.audioManager.setMusicEnabled(value);
                        break;
                }
            }

            this.showNotification('设置已保存', 'success', 1000);
        }
    }

    // 显示成就
    showAchievements() {
        // 实现成就界面
        this.showNotification('成就系统开发中...', 'info');
    }

    // 显示帮助
    showHelp() {
        // 实现帮助界面
        this.showNotification('帮助系统开发中...', 'info');
    }

    // 播放UI音效
    playUISound(soundType) {
        try {
            if (window.audioManager && window.SoundPresets) {
                const presets = SoundPresets.getUIPresets();
                const preset = presets[soundType];
                if (preset) {
                    window.audioManager.playSound(preset.sound, preset.volume);
                }
            }
        } catch (error) {
            // 静默处理音效错误，不影响游戏运行
        }
    }

    // 清理UI
    dispose() {
        // 清理通知
        this.notifications.forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });

        // 清理工具提示
        this.hideTooltips();

        // 清理动画
        this.animations = [];
    }
}

// 粒子系统
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 1000;
    }

    // 添加粒子
    addParticle(particle) {
        if (this.particles.length < this.maxParticles) {
            this.particles.push(particle);
        }
    }

    // 批量添加粒子
    addParticles(particles) {
        particles.forEach(particle => this.addParticle(particle));
    }

    // 更新粒子系统
    update(deltaTime) {
        // 更新现有粒子
        this.particles = this.particles.filter(particle => {
            particle.update();
            return !particle.isDead();
        });
    }

    // 绘制粒子
    draw(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }

    // 清除所有粒子
    clear() {
        this.particles = [];
    }

    // 获取粒子数量
    getParticleCount() {
        return this.particles.length;
    }
}

// 导出类
window.UIManager = UIManager;
window.ParticleSystem = ParticleSystem;