// 游戏主入口文件
(function() {
    'use strict';

    // 全局游戏实例
    let game = null;

    // 页面加载完成后初始化游戏
    document.addEventListener('DOMContentLoaded', function() {
        console.log('页面加载完成，初始化游戏...');
        initializeGame();
    });

    // 初始化游戏
    async function initializeGame() {
        try {
            // 检查浏览器兼容性
            if (!checkBrowserCompatibility()) {
                showCompatibilityError();
                return;
            }

            // 创建游戏实例
            game = new Game();
            window.game = game; // 暴露到全局用于调试

            // 初始化游戏
            await game.initialize();

            console.log('🎮 游戏初始化成功');

        } catch (error) {
            console.error('游戏初始化失败:', error);
            showInitializationError(error);
        }
    }

    // 暴露到全局，供index.html调用
    window.initializeGame = initializeGame;

    // 检查浏览器兼容性
    function checkBrowserCompatibility() {
        const features = [
            'Canvas',
            'AudioContext',
            'localStorage',
            'requestAnimationFrame'
        ];

        const missing = [];

        // 检查 Canvas 支持
        if (!document.createElement('canvas').getContext) {
            missing.push('Canvas');
        }

        // 检查 AudioContext 支持
        if (!window.AudioContext && !window.webkitAudioContext) {
            missing.push('AudioContext');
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
        const errorHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #f8d7da;
                color: #721c24;
                padding: 20px;
                border-radius: 10px;
                border: 1px solid #f5c6cb;
                max-width: 500px;
                text-align: center;
                z-index: 9999;
                font-family: Arial, sans-serif;
            ">
                <h3>浏览器不兼容</h3>
                <p>您的浏览器不支持运行此游戏所需的功能。</p>
                <p>请使用以下现代浏览器之一：</p>
                <ul style="text-align: left; margin: 10px 0;">
                    <li>Chrome 60+</li>
                    <li>Firefox 55+</li>
                    <li>Safari 11+</li>
                    <li>Edge 79+</li>
                </ul>
                <button onclick="location.reload()" style="
                    background: #007bff;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 10px;
                ">重试</button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', errorHTML);
    }

    // 显示初始化错误
    function showInitializationError(error) {
        const errorHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #f8d7da;
                color: #721c24;
                padding: 20px;
                border-radius: 10px;
                border: 1px solid #f5c6cb;
                max-width: 500px;
                text-align: center;
                z-index: 9999;
                font-family: Arial, sans-serif;
            ">
                <h3>游戏初始化失败</h3>
                <p>游戏启动时发生错误。</p>
                <details style="margin: 10px 0; text-align: left;">
                    <summary style="cursor: pointer;">错误详情</summary>
                    <pre style="
                        background: #f1f1f1;
                        padding: 10px;
                        margin: 10px 0;
                        border-radius: 5px;
                        overflow-x: auto;
                        font-size: 12px;
                    ">${error.message}</pre>
                </details>
                <button onclick="location.reload()" style="
                    background: #007bff;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                ">重新加载</button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', errorHTML);
    }

    // 处理页面卸载
    window.addEventListener('beforeunload', function() {
        if (game) {
            game.dispose();
        }
    });

    // 处理页面可见性变化
    document.addEventListener('visibilitychange', function() {
        if (game) {
            if (document.hidden) {
                // 页面隐藏时暂停游戏
                if (game.state === 'playing') {
                    game.pause();
                }
            }
        }
    });

    // 全局错误处理
    window.addEventListener('error', function(event) {
        console.error('全局错误:', event.error);

        if (game && game.uiManager) {
            game.uiManager.showNotification(
                '发生了一个错误，游戏可能无法正常运行',
                'error',
                5000
            );
        }
    });

    // 未处理的 Promise 错误
    window.addEventListener('unhandledrejection', function(event) {
        console.error('未处理的 Promise 错误:', event.reason);

        if (game && game.uiManager) {
            game.uiManager.showNotification(
                '发生了一个异步错误',
                'error',
                3000
            );
        }
    });

    // 开发者工具
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:') {
        // 暴露调试函数到全局
        window.debug = {
            getGame: () => game,
            addScore: (amount) => game?.addScore(amount),
            addMoney: (amount) => game?.addMoney(amount),
            setLevel: (level) => game?.startLevel(level),
            getStorage: () => game?.storage,
            getConfig: () => game?.config,
            showAllItems: () => {
                if (game?.itemFactory) {
                    const types = Object.keys(game.itemFactory.itemConfigs);
                    types.forEach((type, index) => {
                        const x = 100 + (index % 8) * 80;
                        const y = 300 + Math.floor(index / 8) * 80;
                        const item = game.itemFactory.createItem(x, y, type);
                        if (item) {
                            game.items.push(item);
                            game.physics.addObject(item);
                        }
                    });
                }
            },
            clearItems: () => {
                if (game) {
                    game.items = [];
                    game.physics.objects = [game.player.hook];
                }
            },
            toggleDebug: () => {
                if (game?.config) {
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
                if (window.audioManager) {
                    console.log('可用音效:', Array.from(window.audioManager.sounds.keys()));
                }
            }
        };

        console.log('开发者工具已加载。使用 window.debug 访问调试功能。');
        console.log('可用命令:');
        console.log('- debug.getGame() - 获取游戏实例');
        console.log('- debug.addScore(amount) - 添加分数');
        console.log('- debug.addMoney(amount) - 添加金币');
        console.log('- debug.setLevel(level) - 设置关卡');
        console.log('- debug.showAllItems() - 显示所有物品类型');
        console.log('- debug.clearItems() - 清除所有物品');
        console.log('- debug.toggleDebug() - 切换调试显示');
        console.log('- debug.playSound(name) - 播放音效');
        console.log('- debug.listSounds() - 列出所有音效');
    }

    // 性能监控
    if (window.performance && window.performance.mark) {
        window.performance.mark('game-init-start');

        window.addEventListener('load', function() {
            window.performance.mark('game-init-end');
            window.performance.measure('game-init', 'game-init-start', 'game-init-end');

            const measures = window.performance.getEntriesByType('measure');
            const gameInitMeasure = measures.find(m => m.name === 'game-init');

            if (gameInitMeasure) {
                console.log(`游戏初始化耗时: ${gameInitMeasure.duration.toFixed(2)}ms`);
            }
        });
    }

})();