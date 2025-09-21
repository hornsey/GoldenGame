// 简化版游戏主入口文件
(function() {
    'use strict';

    // 全局游戏实例
    let game = null;

    // 等待所有脚本加载完成
    document.addEventListener('DOMContentLoaded', function() {
        // 等待一小段时间确保所有脚本都已加载
        setTimeout(initializeGame, 100);
    });

    // 初始化游戏
    async function initializeGame() {
        try {
            console.log('开始初始化游戏...');

            // 更新进度
            updateProgress(92, '检查浏览器兼容性...');

            // 检查浏览器兼容性
            if (!checkBrowserCompatibility()) {
                showCompatibilityError();
                return;
            }

            updateProgress(95, '创建游戏实例...');

            // 创建游戏实例
            game = new Game();
            window.game = game; // 暴露到全局用于调试

            updateProgress(100, '初始化完成!');

            console.log('游戏初始化成功');

        } catch (error) {
            console.error('游戏初始化失败:', error);
            showInitializationError(error);
        }
    }

    // 更新加载进度
    function updateProgress(percent, text) {
        const progressBar = document.getElementById('loadingProgress');
        const loadingText = document.getElementById('loadingText');
        if (progressBar) progressBar.style.width = percent + '%';
        if (loadingText) loadingText.textContent = text;
    }

    // 检查浏览器兼容性
    function checkBrowserCompatibility() {
        const missing = [];

        // 检查 Canvas 支持
        if (!document.createElement('canvas').getContext) {
            missing.push('Canvas');
        }

        // 检查 localStorage 支持
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
        } catch (e) {
            missing.push('localStorage');
        }

        // 检查 requestAnimationFrame 支持
        if (!window.requestAnimationFrame) {
            missing.push('requestAnimationFrame');
        }

        if (missing.length > 0) {
            console.warn('缺少浏览器功能:', missing);
            return false;
        }

        return true;
    }

    // 显示兼容性错误
    function showCompatibilityError() {
        const errorContainer = document.getElementById('errorContainer');
        const errorMessage = document.getElementById('errorMessage');

        if (errorContainer && errorMessage) {
            errorMessage.innerHTML = `
                <strong>浏览器不兼容</strong><br>
                您的浏览器不支持运行此游戏所需的功能。<br>
                请使用现代浏览器 (Chrome 60+, Firefox 55+, Safari 11+, Edge 79+)
            `;
            errorContainer.style.display = 'block';
        }
    }

    // 显示初始化错误
    function showInitializationError(error) {
        const errorContainer = document.getElementById('errorContainer');
        const errorMessage = document.getElementById('errorMessage');

        if (errorContainer && errorMessage) {
            errorMessage.innerHTML = `
                <strong>游戏初始化失败</strong><br>
                ${error.message}<br>
                <small>${error.stack ? error.stack.split('\n')[0] : ''}</small>
            `;
            errorContainer.style.display = 'block';
        }
    }

    // 处理页面卸载
    window.addEventListener('beforeunload', function() {
        if (game && game.dispose) {
            game.dispose();
        }
    });

    // 处理页面可见性变化
    document.addEventListener('visibilitychange', function() {
        if (game && game.state === 'playing') {
            if (document.hidden) {
                game.pause();
            }
        }
    });

    // 全局错误处理
    window.addEventListener('error', function(event) {
        console.error('全局错误:', event.error);

        // 显示用户友好的错误信息
        if (game && game.showMessage) {
            game.showMessage('发生了一个错误，游戏可能无法正常运行', 'error');
        }
    });

    // 未处理的 Promise 错误
    window.addEventListener('unhandledrejection', function(event) {
        console.error('未处理的 Promise 错误:', event.reason);

        if (game && game.showMessage) {
            game.showMessage('发生了一个异步错误', 'error');
        }
    });

    // 开发者工具 (仅在本地环境启用)
    if (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.protocol === 'file:') {

        // 暴露调试函数到全局
        window.debug = {
            getGame: () => game,
            addScore: (amount) => game?.addScore?.(amount),
            addMoney: (amount) => game?.addMoney?.(amount),
            setLevel: (level) => game?.startLevel?.(level),
            getStorage: () => game?.storage,
            getConfig: () => game?.config,
            toggleDebug: () => {
                if (game?.config?.gameSettings) {
                    game.config.gameSettings.debug = !game.config.gameSettings.debug;
                    console.log('调试模式:', game.config.gameSettings.debug);
                }
            },
            playSound: (soundName) => {
                if (window.audioManager) {
                    window.audioManager.playSound(soundName);
                }
            },
            listSounds: () => {
                if (window.audioManager?.sounds) {
                    console.log('可用音效:', Array.from(window.audioManager.sounds.keys()));
                }
            },
            showAllItems: () => {
                if (game?.itemFactory) {
                    const types = Object.keys(game.itemFactory.itemConfigs);
                    types.forEach((type, index) => {
                        const x = 100 + (index % 8) * 80;
                        const y = 300 + Math.floor(index / 8) * 80;
                        const item = game.itemFactory.createItem(x, y, type);
                        if (item && game.items) {
                            game.items.push(item);
                            if (game.physics) {
                                game.physics.addObject(item);
                            }
                        }
                    });
                    console.log('已添加所有物品类型到游戏中');
                }
            },
            clearItems: () => {
                if (game) {
                    game.items = [];
                    if (game.physics && game.player?.hook) {
                        game.physics.objects = [game.player.hook];
                    }
                    console.log('已清除所有物品');
                }
            }
        };

        console.log('🎮 开发者工具已加载');
        console.log('💡 使用 window.debug 访问调试功能');
        console.log('📝 可用命令:');
        console.log('  - debug.getGame() - 获取游戏实例');
        console.log('  - debug.addScore(amount) - 添加分数');
        console.log('  - debug.addMoney(amount) - 添加金币');
        console.log('  - debug.setLevel(level) - 设置关卡');
        console.log('  - debug.showAllItems() - 显示所有物品类型');
        console.log('  - debug.clearItems() - 清除所有物品');
        console.log('  - debug.toggleDebug() - 切换调试显示');
        console.log('  - debug.playSound(name) - 播放音效');
        console.log('  - debug.listSounds() - 列出所有音效');
    }

})();