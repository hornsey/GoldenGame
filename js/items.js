// 游戏物品系统
class GameItem extends PhysicsObject {
    constructor(x, y, type, config) {
        super(x, y, config.radius, config.mass);

        this.type = type;
        this.config = config;
        this.value = config.value;
        this.grabbed = false;
        this.beingDragged = false;

        // 地下埋藏状态
        this.buried = true; // 默认所有物品都埋藏在地下
        this.initialX = x;  // 记录初始位置
        this.initialY = y;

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

        // 物理属性 - 埋藏物品不受重力影响
        this.applyGravity = false; // 地下物品不受重力
        this.restitution = config.restitution || 0.6;
        this.friction = config.friction || 0.95;

        // 固定位置 - 埋藏物品不移动
        this.vx = 0;
        this.vy = 0;
        this.isStatic = true; // 标记为静态物体
    }

    // 更新物品 - 严格控制物品移动条件
    update(deltaTime) {
        // 只有被钩子直接抓取的物品才能移动
        if (!this.grabbed || this.buried) {
            // 未被抓取或仍埋藏的物品保持完全静止
            this.x = this.initialX;
            this.y = this.initialY;
            this.vx = 0;
            this.vy = 0;

            // 确保静态状态
            this.isStatic = true;
            this.applyGravity = false;
        } else {
            // 只有被抓取且已挖出的物品才能移动
            this.isStatic = false;
            this.applyGravity = true;

            // 减少被抓取物品的摆动
            this.vx *= 0.95;
            this.vy *= 0.95;
        }

        // 更新脉动效果（仅限特殊物品）
        if (this.pulseSpeed > 0 && (this.type === 'diamond' || this.type === 'treasure_chest')) {
            this.scale = 1 + Math.sin(Date.now() * this.pulseSpeed * 0.001) * this.pulseAmount;
        }

        // 更新粒子效果
        this.updateParticles(deltaTime);

        // 特殊物品效果
        this.updateSpecialEffects(deltaTime);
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

    // 绘制黄金 - 支持随机形状
    drawGold(ctx) {
        const variation = this.config.shapeVariation || {};
        const irregularity = variation.irregularity || 0;
        const aspectRatio = variation.aspectRatio || 1;
        const roughness = variation.roughness || 0;
        const seed = variation.shapeSeed || 0;

        // 使用种子生成一致的随机形状
        const seededRandom = (index) => {
            const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
            return x - Math.floor(x);
        };

        ctx.beginPath();

        // 基本形状点，加入随机变化
        const points = [
            { x: -this.radius * 0.8, y: -this.radius * 0.6 },
            { x: this.radius * 0.7, y: -this.radius * 0.8 },
            { x: this.radius * 0.9, y: this.radius * 0.5 },
            { x: -this.radius * 0.5, y: this.radius * 0.8 },
            { x: -this.radius * 0.9, y: this.radius * 0.3 }
        ];

        // 应用随机变化
        points.forEach((point, index) => {
            // 形状不规则化
            const randomX = (seededRandom(index * 2) - 0.5) * irregularity * this.radius * 0.3;
            const randomY = (seededRandom(index * 2 + 1) - 0.5) * irregularity * this.radius * 0.3;

            point.x += randomX;
            point.y = point.y * aspectRatio + randomY;

            // 边缘粗糙化
            const roughX = (seededRandom(index * 3) - 0.5) * roughness * this.radius * 0.2;
            const roughY = (seededRandom(index * 3 + 1) - 0.5) * roughness * this.radius * 0.2;

            point.x += roughX;
            point.y += roughY;
        });

        // 绘制形状
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
        }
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

    // 绘制石头 - 更自然的不规则形状
    drawStone(ctx) {
        const variation = this.config.shapeVariation || {};
        const irregularity = variation.irregularity || 0;
        const aspectRatio = variation.aspectRatio || 1;
        const roughness = variation.roughness || 0;
        const seed = variation.shapeSeed || 0;

        // 使用种子生成一致的随机形状
        const seededRandom = (index) => {
            const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
            return x - Math.floor(x);
        };

        // 不规则石头形状，边数也随机化
        const sides = 6 + Math.floor(seededRandom(0) * 4); // 6-9边
        ctx.beginPath();

        for (let i = 0; i < sides; i++) {
            const angle = (i * Math.PI * 2) / sides;

            // 基础半径加上随机变化
            let radius = this.radius * (0.6 + seededRandom(i + 10) * 0.4);

            // 应用不规则度
            radius *= (1 + (seededRandom(i + 20) - 0.5) * irregularity * 0.5);

            // 应用粗糙度
            radius += (seededRandom(i + 30) - 0.5) * roughness * this.radius * 0.3;

            let x = Math.cos(angle) * radius;
            let y = Math.sin(angle) * radius * aspectRatio;

            // 额外的边缘变化
            x += (seededRandom(i + 40) - 0.5) * roughness * this.radius * 0.2;
            y += (seededRandom(i + 50) - 0.5) * roughness * this.radius * 0.2;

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

    // 被抓取时的处理 - 从埋藏状态改为可移动
    onGrabbed() {
        this.grabbed = true;
        this.beingDragged = true;

        // 从埋藏状态中挖出
        this.buried = false;
        this.isStatic = false;

        // 现在可以受重力影响（被挖出后）
        this.applyGravity = true;

        // 触发抓取效果
        this.createGrabEffect();

        // 播放音效
        if (window.audioManager) {
            window.audioManager.playSound('grab');
        }

        console.log(`🏗️ ${this.config.name} 被挖出! 位置: (${this.x.toFixed(1)}, ${this.y.toFixed(1)})`);
    }

    // 创建抓取效果 - 挖掘效果
    createGrabEffect() {
        // 土块飞溅效果（模拟挖掘）
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.randomBetween(2, 6);
            const particle = Utils.createParticle(
                this.x + (Math.random() - 0.5) * this.radius * 2,
                this.y + (Math.random() - 0.5) * this.radius * 2,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed - Utils.randomBetween(1, 3), // 向上飞溅
                40,
                Utils.randomChoice(['#8B4513', '#A0522D', '#654321', '#DEB887']), // 土的颜色
                Utils.randomBetween(2, 4)
            );
            this.particles.push(particle);
        }

        // 物品本身的闪光效果
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const speed = 2;
            const particle = Utils.createParticle(
                this.x, this.y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                25,
                this.color,
                2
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
                rotationSpeed: 0, // 移除转动
                glowing: false,
                applyGravity: false, // 埋藏时不受重力
                buried: true
            },
            gold_medium: {
                name: '中金块',
                description: '中等价值的黄金块',
                radius: 18,
                mass: 2,
                value: 150,
                color: '#FFD700',
                strokeColor: '#B8860B',
                rotationSpeed: 0, // 移除转动
                glowing: true,
                applyGravity: false, // 埋藏时不受重力
                buried: true
            },
            gold_large: {
                name: '大金块',
                description: '价值很高的大型黄金',
                radius: 25,
                mass: 4,
                value: 300,
                color: '#FFD700',
                strokeColor: '#B8860B',
                rotationSpeed: 0, // 移除转动
                glowing: true,
                pulseSpeed: 0.003,
                pulseAmount: 0.1,
                applyGravity: false, // 埋藏时不受重力
                buried: true
            },
            diamond: {
                name: '钻石',
                description: '极其珍贵的宝石',
                radius: 15,
                mass: 1.5,
                value: 500,
                color: '#E0FFFF',
                strokeColor: '#B0E0E6',
                rotationSpeed: 0, // 移除转动
                glowing: true,
                pulseSpeed: 0.005,
                pulseAmount: 0.15,
                applyGravity: false, // 埋藏时不受重力
                buried: true
            },
            stone: {
                name: '石头',
                description: '毫无价值的普通石头',
                radius: 16,
                mass: 3,
                value: 5,
                color: '#696969',
                strokeColor: '#2F4F4F',
                rotationSpeed: 0, // 移除转动
                applyGravity: false, // 埋藏时不受重力
                buried: true
            },
            bone: {
                name: '骨头',
                description: '古老的骨头，价值很低',
                radius: 14,
                mass: 0.5,
                value: 10,
                color: '#F5F5DC',
                strokeColor: '#D2B48C',
                rotationSpeed: 0, // 移除转动
                applyGravity: false, // 埋藏时不受重力
                buried: true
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
                pulseAmount: 0.08,
                applyGravity: false, // 埋藏时不受重力
                buried: true
            },
            dynamite: {
                name: '炸药',
                description: '可以炸毁周围物品的炸药',
                radius: 12,
                mass: 1,
                value: 0,
                color: '#8B0000',
                strokeColor: '#000000',
                special: true,
                applyGravity: false, // 埋藏时不受重力
                buried: true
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
                special: true,
                applyGravity: false, // 埋藏时不受重力
                buried: true
            }
        };
    }

    // 创建物品 - 支持大小形状随机化
    createItem(x, y, type) {
        const config = this.itemConfigs[type];
        if (!config) {
            console.warn(`未知的物品类型: ${type}`);
            return null;
        }

        // 克隆配置以避免修改原始配置
        const itemConfig = { ...config };

        // 随机化半径（大小）- 根据物品类型调整变化范围
        const sizeVariation = this.getSizeVariation(type);
        const radiusMultiplier = 1 + (Math.random() - 0.5) * sizeVariation;
        itemConfig.radius = Math.max(8, config.radius * radiusMultiplier);

        // 随机化形状参数
        itemConfig.shapeVariation = {
            // 不规则度：0-1，值越高越不规则
            irregularity: Math.random() * 0.5,
            // 拉伸比例：控制宽高比
            aspectRatio: 0.7 + Math.random() * 0.6, // 0.7-1.3
            // 边缘粗糙度
            roughness: Math.random() * 0.3,
            // 形状种子，用于保持一致的随机形状
            shapeSeed: Math.random()
        };

        return new GameItem(x, y, type, itemConfig);
    }

    // 获取不同物品类型的大小变化范围
    getSizeVariation(type) {
        const variations = {
            'gold_small': 0.4,    // 小金块：±20%
            'gold_medium': 0.6,   // 中金块：±30%
            'gold_large': 0.8,    // 大金块：±40%
            'diamond': 0.3,       // 钻石：±15% (保持相对规整)
            'stone': 0.8,         // 石头：±40% (最不规则)
            'bone': 0.5,          // 骨头：±25%
            'treasure_chest': 0.2, // 宝箱：±10% (形状相对固定)
            'dynamite': 0.1,      // 炸药：±5% (工业品，较规整)
            'mystery_bag': 0.3    // 神秘袋：±15%
        };

        return variations[type] || 0.3;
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

    // 批量生成物品 - 优化的地下随机分布
    generateItems(count, bounds, distribution) {
        const items = [];
        const minDistance = 25; // 减少最小距离，让分布更紧密自然
        const maxAttempts = 100; // 增加尝试次数
        const placedPositions = [];

        for (let i = 0; i < count; i++) {
            const types = Object.keys(distribution);
            const weights = Object.values(distribution);
            const selectedType = Utils.weightedRandomChoice(types, weights);

            let x, y;
            let validPosition = false;
            let attempts = 0;

            // 优化的地下分布算法
            while (!validPosition && attempts < maxAttempts) {
                // 水平位置完全随机
                x = Utils.randomBetween(bounds.minX + 30, bounds.maxX - 30);

                // 垂直分布 - 改进的深度算法
                const depthRatio = Math.random(); // 0-1的随机深度比例
                const baseDepth = bounds.minY + (bounds.maxY - bounds.minY) * 0.2; // 从20%深度开始

                if (selectedType.includes('diamond') || selectedType.includes('treasure')) {
                    // 钻石和宝箱：深层分布，但有一定随机性 (50%-95%)
                    const minDepth = 0.5 + Math.random() * 0.2; // 50%-70%
                    const maxDepth = 0.75 + Math.random() * 0.2; // 75%-95%
                    y = bounds.minY + (bounds.maxY - bounds.minY) * Utils.randomBetween(minDepth, maxDepth);
                } else if (selectedType.includes('gold_large')) {
                    // 大金块：中深层随机分布 (30%-80%)
                    const minDepth = 0.3 + Math.random() * 0.15; // 30%-45%
                    const maxDepth = 0.65 + Math.random() * 0.15; // 65%-80%
                    y = bounds.minY + (bounds.maxY - bounds.minY) * Utils.randomBetween(minDepth, maxDepth);
                } else if (selectedType.includes('gold_medium')) {
                    // 中金块：中层随机分布 (20%-70%)
                    const minDepth = 0.2 + Math.random() * 0.1; // 20%-30%
                    const maxDepth = 0.6 + Math.random() * 0.1; // 60%-70%
                    y = bounds.minY + (bounds.maxY - bounds.minY) * Utils.randomBetween(minDepth, maxDepth);
                } else if (selectedType.includes('gold_small')) {
                    // 小金块：浅中层随机分布 (10%-60%)
                    const minDepth = 0.1 + Math.random() * 0.1; // 10%-20%
                    const maxDepth = 0.5 + Math.random() * 0.1; // 50%-60%
                    y = bounds.minY + (bounds.maxY - bounds.minY) * Utils.randomBetween(minDepth, maxDepth);
                } else {
                    // 石头、骨头等：全区域随机分布，但倾向于浅层
                    const depthBias = Math.pow(Math.random(), 1.5); // 偏向浅层的分布
                    y = bounds.minY + (bounds.maxY - bounds.minY) * depthBias;
                }

                // 添加小幅度的随机偏移，增加自然感
                x += (Math.random() - 0.5) * 40;
                y += (Math.random() - 0.5) * 30;

                // 确保不超出边界
                x = Math.max(bounds.minX + 20, Math.min(bounds.maxX - 20, x));
                y = Math.max(bounds.minY + 20, Math.min(bounds.maxY - 20, y));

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

            // 如果还是找不到位置，使用安全的随机位置
            if (!validPosition) {
                x = Utils.randomBetween(bounds.minX + 40, bounds.maxX - 40);
                y = Utils.randomBetween(bounds.minY + 40, bounds.maxY - 40);
            }

            const item = this.createItem(x, y, selectedType);
            if (item) {
                items.push(item);
                placedPositions.push({ x, y, type: selectedType });
            }
        }

        console.log(`🗿 生成了 ${items.length} 个物品，分布在地下各层`);
        return items;
    }
}

// 导出类
window.GameItem = GameItem;
window.ItemFactory = ItemFactory;