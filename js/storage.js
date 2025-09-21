// 游戏数据存储管理
class GameStorage {
    constructor() {
        this.storageKey = 'goldenMiningGame';
        this.defaultData = {
            player: {
                level: 1,
                totalScore: 0,
                coins: 1000,
                experience: 0,
                upgrades: {
                    hookPower: 1,
                    ropeSpeed: 1,
                    dynamitePower: 1,
                    luck: 1
                },
                achievements: [],
                unlockedLevels: [1]
            },
            settings: {
                soundEnabled: true,
                musicEnabled: true,
                soundVolume: 0.7,
                musicVolume: 0.5,
                quality: 'medium',
                controls: 'click',
                language: 'zh-CN'
            },
            progress: {
                currentLevel: 1,
                bestScores: {},
                completedLevels: [],
                totalPlayTime: 0,
                gamesPlayed: 0
            },
            statistics: {
                totalItemsCaught: 0,
                totalGoldCollected: 0,
                totalDiamondsFound: 0,
                perfectRounds: 0,
                explosionsUsed: 0
            }
        };
        this.data = this.loadData();
    }

    // 加载游戏数据
    loadData() {
        try {
            const savedData = localStorage.getItem(this.storageKey);
            if (savedData) {
                const parsedData = JSON.parse(savedData);
                // 合并默认数据和保存的数据，确保新字段存在
                return this.mergeData(this.defaultData, parsedData);
            }
        } catch (error) {
            console.warn('加载游戏数据失败:', error);
        }
        return JSON.parse(JSON.stringify(this.defaultData));
    }

    // 合并数据对象
    mergeData(defaultObj, savedObj) {
        const result = { ...defaultObj };
        for (const key in savedObj) {
            if (typeof defaultObj[key] === 'object' && defaultObj[key] !== null && !Array.isArray(defaultObj[key])) {
                result[key] = this.mergeData(defaultObj[key], savedObj[key]);
            } else {
                result[key] = savedObj[key];
            }
        }
        return result;
    }

    // 保存游戏数据
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
            return true;
        } catch (error) {
            console.error('保存游戏数据失败:', error);
            return false;
        }
    }

    // 获取玩家数据
    getPlayerData() {
        return this.data.player;
    }

    // 获取设置数据
    getSettings() {
        return this.data.settings;
    }

    // 获取进度数据
    getProgress() {
        return this.data.progress;
    }

    // 获取统计数据
    getStatistics() {
        return this.data.statistics;
    }

    // 更新玩家金币
    updateCoins(amount) {
        this.data.player.coins += amount;
        this.saveData();
    }

    // 更新玩家分数
    updateScore(score) {
        this.data.player.totalScore += score;
        this.saveData();
    }

    // 更新最佳分数
    updateBestScore(level, score) {
        if (!this.data.progress.bestScores[level] || score > this.data.progress.bestScores[level]) {
            this.data.progress.bestScores[level] = score;
            this.saveData();
            return true; // 新纪录
        }
        return false;
    }

    // 解锁关卡
    unlockLevel(level) {
        if (!this.data.player.unlockedLevels.includes(level)) {
            this.data.player.unlockedLevels.push(level);
            this.data.player.unlockedLevels.sort((a, b) => a - b);
            this.saveData();
        }
    }

    // 完成关卡
    completeLevel(level, score, time) {
        if (!this.data.progress.completedLevels.includes(level)) {
            this.data.progress.completedLevels.push(level);
        }
        this.updateBestScore(level, score);
        this.unlockLevel(level + 1);
        this.saveData();
    }

    // 升级装备
    upgradeEquipment(type, cost) {
        if (this.data.player.coins >= cost) {
            this.data.player.coins -= cost;
            this.data.player.upgrades[type]++;
            this.saveData();
            return true;
        }
        return false;
    }

    // 更新设置
    updateSetting(key, value) {
        this.data.settings[key] = value;
        this.saveData();
    }

    // 添加成就
    addAchievement(achievementId) {
        if (!this.data.player.achievements.includes(achievementId)) {
            this.data.player.achievements.push(achievementId);
            this.saveData();
            return true;
        }
        return false;
    }

    // 更新统计数据
    updateStatistic(key, value) {
        this.data.statistics[key] += value;
        this.saveData();
    }

    // 重置游戏数据
    resetData() {
        this.data = JSON.parse(JSON.stringify(this.defaultData));
        this.saveData();
    }

    // 导出数据
    exportData() {
        return JSON.stringify(this.data, null, 2);
    }

    // 导入数据
    importData(jsonData) {
        try {
            const importedData = JSON.parse(jsonData);
            this.data = this.mergeData(this.defaultData, importedData);
            this.saveData();
            return true;
        } catch (error) {
            console.error('导入数据失败:', error);
            return false;
        }
    }
}

// 游戏配置管理
class GameConfig {
    constructor() {
        this.gameSettings = {
            canvas: {
                width: 800,
                height: 600,
                backgroundColor: '#2F1B14'
            },
            physics: {
                gravity: 0.5,
                friction: 0.98,
                hookSpeed: 3,
                ropeLength: 400,
                swingAngle: 60,
                swingSpeed: 0.02
            },
            player: {
                startX: 400,
                startY: 50,
                hookSize: 8,
                ropeWidth: 2
            },
            items: {
                spawnRate: 0.1,
                maxItems: 50,
                valueMultiplier: 1.0
            },
            levels: this.loadLevelConfig(),
            upgrades: this.loadUpgradeConfig(),
            achievements: this.loadAchievementConfig()
        };
    }

    // 加载关卡配置
    loadLevelConfig() {
        return [
            {
                id: 1,
                name: "初来乍到",
                target: 1000,
                timeLimit: 60,
                itemDistribution: {
                    gold_small: 0.4,
                    gold_medium: 0.3,
                    gold_large: 0.1,
                    stone: 0.15,
                    diamond: 0.05
                },
                background: "mine1"
            },
            {
                id: 2,
                name: "深入矿井",
                target: 2000,
                timeLimit: 70,
                itemDistribution: {
                    gold_small: 0.3,
                    gold_medium: 0.3,
                    gold_large: 0.15,
                    stone: 0.1,
                    diamond: 0.08,
                    bone: 0.04
                },
                background: "mine2"
            },
            {
                id: 3,
                name: "黄金宝库",
                target: 3500,
                timeLimit: 80,
                itemDistribution: {
                    gold_small: 0.25,
                    gold_medium: 0.25,
                    gold_large: 0.2,
                    stone: 0.08,
                    diamond: 0.12,
                    bone: 0.05,
                    treasure_chest: 0.05
                },
                background: "mine3"
            },
            {
                id: 4,
                name: "危险地带",
                target: 5000,
                timeLimit: 90,
                itemDistribution: {
                    gold_small: 0.2,
                    gold_medium: 0.2,
                    gold_large: 0.2,
                    stone: 0.1,
                    diamond: 0.15,
                    bone: 0.08,
                    treasure_chest: 0.05,
                    dynamite: 0.02
                },
                background: "mine4"
            },
            {
                id: 5,
                name: "宝藏之王",
                target: 8000,
                timeLimit: 100,
                itemDistribution: {
                    gold_small: 0.15,
                    gold_medium: 0.15,
                    gold_large: 0.25,
                    stone: 0.05,
                    diamond: 0.2,
                    bone: 0.05,
                    treasure_chest: 0.1,
                    dynamite: 0.03,
                    mystery_bag: 0.02
                },
                background: "mine5"
            }
        ];
    }

    // 加载升级配置
    loadUpgradeConfig() {
        return {
            hookPower: {
                name: "钩子力量",
                description: "提升钩子抓取重物的能力",
                maxLevel: 10,
                baseCost: 100,
                costMultiplier: 1.5,
                effect: (level) => 1 + (level - 1) * 0.3
            },
            ropeSpeed: {
                name: "绳索速度",
                description: "增加钩子移动和收回速度",
                maxLevel: 10,
                baseCost: 150,
                costMultiplier: 1.4,
                effect: (level) => 1 + (level - 1) * 0.2
            },
            dynamitePower: {
                name: "炸药威力",
                description: "增加炸药爆炸范围和效果",
                maxLevel: 8,
                baseCost: 200,
                costMultiplier: 1.6,
                effect: (level) => 1 + (level - 1) * 0.4
            },
            luck: {
                name: "幸运值",
                description: "提升稀有物品出现概率",
                maxLevel: 5,
                baseCost: 300,
                costMultiplier: 2.0,
                effect: (level) => 1 + (level - 1) * 0.25
            }
        };
    }

    // 加载成就配置
    loadAchievementConfig() {
        return [
            {
                id: "first_gold",
                name: "初次收获",
                description: "获得第一块黄金",
                icon: "🥇",
                reward: 50
            },
            {
                id: "diamond_hunter",
                name: "钻石猎人",
                description: "累计获得10颗钻石",
                icon: "💎",
                condition: (stats) => stats.totalDiamondsFound >= 10,
                reward: 200
            },
            {
                id: "gold_collector",
                name: "黄金收藏家",
                description: "累计收集1000金币",
                icon: "🏆",
                condition: (stats) => stats.totalGoldCollected >= 1000,
                reward: 300
            },
            {
                id: "perfect_round",
                name: "完美表现",
                description: "在一轮游戏中达到目标分数且时间剩余50%以上",
                icon: "⭐",
                reward: 100
            },
            {
                id: "speed_demon",
                name: "速度恶魔",
                description: "在30秒内完成一个关卡",
                icon: "⚡",
                reward: 150
            },
            {
                id: "treasure_master",
                name: "宝藏大师",
                description: "开启10个宝箱",
                icon: "📦",
                condition: (stats) => stats.treasureChestsOpened >= 10,
                reward: 250
            },
            {
                id: "explosive_expert",
                name: "爆破专家",
                description: "使用炸药50次",
                icon: "💣",
                condition: (stats) => stats.explosionsUsed >= 50,
                reward: 200
            },
            {
                id: "level_master",
                name: "关卡大师",
                description: "完成所有关卡",
                icon: "👑",
                condition: (progress) => progress.completedLevels.length >= 5,
                reward: 500
            }
        ];
    }

    // 获取关卡配置
    getLevelConfig(levelId) {
        return this.gameSettings.levels.find(level => level.id === levelId);
    }

    // 获取升级配置
    getUpgradeConfig(upgradeType) {
        return this.gameSettings.upgrades[upgradeType];
    }

    // 计算升级费用
    getUpgradeCost(upgradeType, currentLevel) {
        const config = this.getUpgradeConfig(upgradeType);
        if (!config || currentLevel >= config.maxLevel) return null;
        return Math.floor(config.baseCost * Math.pow(config.costMultiplier, currentLevel - 1));
    }

    // 获取升级效果
    getUpgradeEffect(upgradeType, level) {
        const config = this.getUpgradeConfig(upgradeType);
        return config ? config.effect(level) : 1;
    }

    // 获取成就配置
    getAchievementConfig(achievementId) {
        return this.gameSettings.achievements.find(achievement => achievement.id === achievementId);
    }

    // 检查成就完成条件
    checkAchievements(stats, progress, storage) {
        const newAchievements = [];

        this.gameSettings.achievements.forEach(achievement => {
            if (!storage.getPlayerData().achievements.includes(achievement.id)) {
                let completed = false;

                if (achievement.condition) {
                    if (achievement.id.includes('level') || achievement.id.includes('perfect')) {
                        completed = achievement.condition(progress);
                    } else {
                        completed = achievement.condition(stats);
                    }
                } else {
                    // 特殊成就检查
                    switch (achievement.id) {
                        case "first_gold":
                            completed = stats.totalGoldCollected > 0;
                            break;
                    }
                }

                if (completed) {
                    newAchievements.push(achievement);
                    storage.addAchievement(achievement.id);
                    storage.updateCoins(achievement.reward);
                }
            }
        });

        return newAchievements;
    }
}

// 导出类
window.GameStorage = GameStorage;
window.GameConfig = GameConfig;