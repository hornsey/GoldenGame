// 游戏物品系统
class GameItem extends PhysicsObject {
    constructor(x, y, type, config) {
        super(x, y, config.radius, config.mass);

        this.type = type;
        this.config = config;
        this.value = config.value;
        this.grabbed = false;
        this.beingDragged = false;

        // 视觉属性
        this.color = config.color;
        this.strokeColor = config.strokeColor;
        this.strokeWidth = config.strokeWidth || 2;
        this.image = null;

        // 动画属性
        this.rotation = 0;
        this.rotationSpeed = config.rotationSpeed || 0;
        this.scale = 1;
        this.pulseSpeed = config.pulseSpeed || 0;
        this.pulseAmount = config.pulseAmount || 0;

        // 特殊效果
        this.glowing = config.glowing || false;
        this.particles = [];
        this.sparkleTimer = 0;

        // 碰撞处理
        this.onCollision = this.handleCollision.bind(this);

        // 设置物理属性
        this.applyGravity = config.applyGravity !== false;
        this.restitution = config.restitution || 0.6;
        this.friction = config.friction || 0.95;
    }

    // 更新物品
    update(deltaTime) {
        // 更新旋转
        this.rotation += this.rotationSpeed * deltaTime;

        // 更新脉动效果
        if (this.pulseSpeed > 0) {
            this.scale = 1 + Math.sin(Date.now() * this.pulseSpeed * 0.001) * this.pulseAmount;
        }

        // 更新粒子效果
        this.updateParticles(deltaTime);

        // 特殊物品效果
        this.updateSpecialEffects(deltaTime);

        // 如果被抓取，减少物理计算
        if (this.grabbed) {
            this.vy *= 0.95; // 减少摆动
        }
    }

    // 绘制物品
    draw(ctx) {
        ctx.save();

        // 移动到物品位置
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale, this.scale);

        // 绘制发光效果
        if (this.glowing) {
            this.drawGlow(ctx);
        }

        // 绘制物品主体
        if (this.image) {
            this.drawImage(ctx);
        } else {
            this.drawShape(ctx);
        }

        // 绘制描边
        if (this.strokeColor) {
            ctx.strokeStyle = this.strokeColor;
            ctx.lineWidth = this.strokeWidth;
            ctx.stroke();
        }

        ctx.restore();

        // 绘制粒子效果
        this.drawParticles(ctx);

        // 绘制价值显示
        if (this.grabbed) {
            this.drawValueDisplay(ctx);
        }
    }

    // 绘制发光效果
    drawGlow(ctx) {
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius * 2);
        gradient.addColorStop(0, this.color + '80');
        gradient.addColorStop(0.5, this.color + '40');
        gradient.addColorStop(1, this.color + '00');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // 绘制图片
    drawImage(ctx) {
        if (this.image.complete) {
            const size = this.radius * 2;
            ctx.drawImage(this.image, -size/2, -size/2, size, size);
        }
    }

    // 绘制形状
    drawShape(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();

        switch (this.type) {
            case 'gold_small':
            case 'gold_medium':
            case 'gold_large':
                this.drawGold(ctx);
                break;
            case 'diamond':
                this.drawDiamond(ctx);
                break;
            case 'stone':
                this.drawStone(ctx);
                break;
            case 'bone':
                this.drawBone(ctx);
                break;
            case 'treasure_chest':
                this.drawTreasureChest(ctx);
                break;
            case 'dynamite':
                this.drawDynamite(ctx);
                break;
            case 'mystery_bag':
                this.drawMysteryBag(ctx);
                break;
            default:
                ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        }

        ctx.fill();
    }

    // 绘制黄金
    drawGold(ctx) {
        // 不规则黄金块形状
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.8, -this.radius * 0.6);
        ctx.lineTo(this.radius * 0.7, -this.radius * 0.8);
        ctx.lineTo(this.radius * 0.9, this.radius * 0.5);
        ctx.lineTo(-this.radius * 0.5, this.radius * 0.8);
        ctx.lineTo(-this.radius * 0.9, this.radius * 0.3);
        ctx.closePath();
    }

    // 绘制钻石
    drawDiamond(ctx) {
        const points = 6;
        const outerRadius = this.radius * 0.8;
        const innerRadius = this.radius * 0.4;

        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / points;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
    }

    // 绘制石头
    drawStone(ctx) {
        // 不规则石头形状
        const sides = 8;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const angle = (i * Math.PI * 2) / sides;
            const radius = this.radius * (0.7 + Math.random() * 0.3);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
    }

    // 绘制骨头
    drawBone(ctx) {
        // 简化的骨头形状
        ctx.beginPath();
        ctx.arc(-this.radius * 0.6, 0, this.radius * 0.4, 0, Math.PI * 2);
        ctx.arc(this.radius * 0.6, 0, this.radius * 0.4, 0, Math.PI * 2);
        ctx.rect(-this.radius * 0.6, -this.radius * 0.2, this.radius * 1.2, this.radius * 0.4);
        ctx.fill();
    }

    // 绘制宝箱
    drawTreasureChest(ctx) {
        // 宝箱主体
        ctx.fillRect(-this.radius, -this.radius * 0.6, this.radius * 2, this.radius * 1.2);

        // 宝箱盖子
        ctx.fillStyle = this.config.lidColor || '#8B4513';
        ctx.fillRect(-this.radius, -this.radius, this.radius * 2, this.radius * 0.4);

        // 锁
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-this.radius * 0.1, -this.radius * 0.3, this.radius * 0.2, this.radius * 0.3);
    }

    // 绘制炸药
    drawDynamite(ctx) {
        // 炸药棒
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(-this.radius * 0.8, -this.radius * 0.3, this.radius * 1.6, this.radius * 0.6);

        // 导火线
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.radius * 0.8, 0);
        ctx.lineTo(this.radius * 1.2, -this.radius * 0.5);
        ctx.stroke();
    }

    // 绘制神秘袋
    drawMysteryBag(ctx) {
        // 袋子主体
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.8, -this.radius * 0.5);
        ctx.lineTo(this.radius * 0.8, -this.radius * 0.5);
        ctx.lineTo(this.radius * 0.6, this.radius * 0.8);
        ctx.lineTo(-this.radius * 0.6, this.radius * 0.8);
        ctx.closePath();

        // 袋口
        ctx.fillStyle = this.config.topColor || '#654321';
        ctx.fillRect(-this.radius * 0.9, -this.radius * 0.7, this.radius * 1.8, this.radius * 0.3);
    }

    // 绘制价值显示
    drawValueDisplay(ctx) {
        ctx.save();
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 背景
        const text = `+${this.value}`;
        const metrics = ctx.measureText(text);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(this.x - metrics.width/2 - 5, this.y - this.radius - 25,
                     metrics.width + 10, 20);

        // 文字
        ctx.fillStyle = '#FFD700';
        ctx.fillText(text, this.x, this.y - this.radius - 15);
        ctx.restore();
    }

    // 更新粒子效果
    updateParticles(deltaTime) {
        // 更新现有粒子
        this.particles = this.particles.filter(particle => {
            particle.update();
            return !particle.isDead();
        });

        // 为特殊物品添加粒子
        if (this.type === 'diamond' || this.type === 'treasure_chest') {
            this.sparkleTimer += deltaTime;
            if (this.sparkleTimer > 200) {
                this.addSparkleParticle();
                this.sparkleTimer = 0;
            }
        }
    }

    // 添加闪烁粒子
    addSparkleParticle() {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * this.radius;
        const x = this.x + Math.cos(angle) * radius;
        const y = this.y + Math.sin(angle) * radius;

        const particle = Utils.createParticle(
            x, y,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            30,
            '#FFD700',
            2
        );

        this.particles.push(particle);
    }

    // 绘制粒子
    drawParticles(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }

    // 更新特殊效果
    updateSpecialEffects(deltaTime) {
        switch (this.type) {
            case 'dynamite':
                this.updateDynamiteEffect(deltaTime);
                break;
            case 'mystery_bag':
                this.updateMysteryBagEffect(deltaTime);
                break;
        }
    }

    // 更新炸药效果
    updateDynamiteEffect(deltaTime) {
        // 添加闪烁效果
        if (this.grabbed) {
            this.pulseSpeed = 0.01;
            this.pulseAmount = 0.1;
        }
    }

    // 更新神秘袋效果
    updateMysteryBagEffect(deltaTime) {
        // 添加神秘的颜色变化
        const hue = (Date.now() * 0.001) % 360;
        this.color = `hsl(${hue}, 70%, 50%)`;
    }

    // 处理碰撞
    handleCollision(other) {
        if (other.type === 'hook' && !this.grabbed) {
            this.onGrabbed();
        }
    }

    // 被抓取时的处理
    onGrabbed() {
        this.grabbed = true;
        this.beingDragged = true;
        this.applyGravity = false;

        // 触发抓取效果
        this.createGrabEffect();

        // 播放音效
        if (window.audioManager) {
            window.audioManager.playSound('grab');
        }
    }

    // 创建抓取效果
    createGrabEffect() {
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const speed = 3;
            const particle = Utils.createParticle(
                this.x, this.y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                20,
                this.color,
                3
            );
            this.particles.push(particle);
        }
    }

    // 获取物品信息
    getInfo() {
        return {
            type: this.type,
            value: this.value,
            name: this.config.name,
            description: this.config.description
        };
    }

    // 爆炸效果（用于炸药）
    explode() {
        // 创建爆炸粒子
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.randomBetween(5, 15);
            const particle = Utils.createParticle(
                this.x, this.y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                60,
                Utils.randomChoice(['#FF4500', '#FF6347', '#FFD700']),
                Utils.randomBetween(3, 8)
            );
            this.particles.push(particle);
        }

        // 播放爆炸音效
        if (window.audioManager) {
            window.audioManager.playSound('explosion');
        }
    }
}

// 物品工厂
class ItemFactory {
    constructor() {
        this.itemConfigs = {
            gold_small: {
                name: '小金块',
                description: '价值不高但很常见的黄金',
                radius: 12,
                mass: 1,
                value: 50,
                color: '#FFD700',
                strokeColor: '#B8860B',
                rotationSpeed: 0.01,
                glowing: false
            },
            gold_medium: {
                name: '中金块',
                description: '中等价值的黄金块',
                radius: 18,
                mass: 2,
                value: 150,
                color: '#FFD700',
                strokeColor: '#B8860B',
                rotationSpeed: 0.005,
                glowing: true
            },
            gold_large: {
                name: '大金块',
                description: '价值很高的大型黄金',
                radius: 25,
                mass: 4,
                value: 300,
                color: '#FFD700',
                strokeColor: '#B8860B',
                rotationSpeed: 0.002,
                glowing: true,
                pulseSpeed: 0.003,
                pulseAmount: 0.1
            },
            diamond: {
                name: '钻石',
                description: '极其珍贵的宝石',
                radius: 15,
                mass: 1.5,
                value: 500,
                color: '#E0FFFF',
                strokeColor: '#B0E0E6',
                rotationSpeed: 0.02,
                glowing: true,
                pulseSpeed: 0.005,
                pulseAmount: 0.15
            },
            stone: {
                name: '石头',
                description: '毫无价值的普通石头',
                radius: 16,
                mass: 3,
                value: 5,
                color: '#696969',
                strokeColor: '#2F4F4F',
                rotationSpeed: 0.001
            },
            bone: {
                name: '骨头',
                description: '古老的骨头，价值很低',
                radius: 14,
                mass: 0.5,
                value: 10,
                color: '#F5F5DC',
                strokeColor: '#D2B48C',
                rotationSpeed: 0.005
            },
            treasure_chest: {
                name: '宝箱',
                description: '装满宝物的神秘宝箱',
                radius: 20,
                mass: 3,
                value: 1000,
                color: '#8B4513',
                lidColor: '#654321',
                strokeColor: '#FFD700',
                strokeWidth: 3,
                glowing: true,
                pulseSpeed: 0.002,
                pulseAmount: 0.08
            },
            dynamite: {
                name: '炸药',
                description: '可以炸毁周围物品的炸药',
                radius: 12,
                mass: 1,
                value: 0,
                color: '#8B0000',
                strokeColor: '#000000',
                special: true
            },
            mystery_bag: {
                name: '神秘袋',
                description: '装着未知宝物的神秘袋子',
                radius: 18,
                mass: 2,
                value: 200,
                color: '#800080',
                topColor: '#654321',
                strokeColor: '#FFD700',
                glowing: true,
                special: true
            }
        };
    }

    // 创建物品
    createItem(x, y, type) {
        const config = this.itemConfigs[type];
        if (!config) {
            console.warn(`未知的物品类型: ${type}`);
            return null;
        }

        return new GameItem(x, y, type, { ...config });
    }

    // 获取物品配置
    getItemConfig(type) {
        return this.itemConfigs[type];
    }

    // 随机生成物品
    generateRandomItem(x, y, distribution) {
        const types = Object.keys(distribution);
        const weights = Object.values(distribution);
        const selectedType = Utils.weightedRandomChoice(types, weights);

        return this.createItem(x, y, selectedType);
    }

    // 批量生成物品
    generateItems(count, bounds, distribution) {
        const items = [];
        const minDistance = 30; // 物品之间的最小距离，确保散开
        const maxAttempts = 50; // 每个物品的最大尝试次数
        const placedPositions = []; // 已放置物品的位置

        for (let i = 0; i < count; i++) {
            const types = Object.keys(distribution);
            const weights = Object.values(distribution);
            const selectedType = Utils.weightedRandomChoice(types, weights);

            let x, y;
            let validPosition = false;
            let attempts = 0;

            // 尝试找到合适的位置，确保物品散开
            while (!validPosition && attempts < maxAttempts) {
                x = Utils.randomBetween(bounds.minX, bounds.maxX);

                // 根据物品类型和价值决定生成深度
                if (selectedType.includes('diamond')) {
                    // 钻石在最深层 (80%-100%)
                    y = Utils.randomBetween(
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.8,
                        bounds.maxY
                    );
                } else if (selectedType.includes('gold_large') || selectedType.includes('treasure')) {
                    // 大金块和宝箱在深层 (60%-90%)
                    y = Utils.randomBetween(
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.6,
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.9
                    );
                } else if (selectedType.includes('gold_medium')) {
                    // 中金块在中深层 (40%-80%)
                    y = Utils.randomBetween(
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.4,
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.8
                    );
                } else if (selectedType.includes('gold_small')) {
                    // 小金块在中层 (20%-70%)
                    y = Utils.randomBetween(
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.2,
                        bounds.minY + (bounds.maxY - bounds.minY) * 0.7
                    );
                } else {
                    // 石头、骨头等普通物品分布在整个区域
                    y = Utils.randomBetween(bounds.minY, bounds.maxY);
                }

                // 检查与已放置物品的距离
                validPosition = true;
                for (const pos of placedPositions) {
                    const distance = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
                    if (distance < minDistance) {
                        validPosition = false;
                        break;
                    }
                }

                attempts++;
            }

            // 如果找不到合适位置，使用随机位置
            if (!validPosition) {
                x = Utils.randomBetween(bounds.minX, bounds.maxX);
                y = Utils.randomBetween(bounds.minY, bounds.maxY);
            }

            const item = this.createItem(x, y, selectedType);
            if (item) {
                items.push(item);
                placedPositions.push({ x, y });
            }
        }

        return items;
    }
}

// 导出类
window.GameItem = GameItem;
window.ItemFactory = ItemFactory;