// 玩家控制和钩子系统
class Player {
    constructor(x, y, config) {
        this.x = x;
        this.y = y;
        this.config = config;

        // 玩家状态
        this.state = 'idle'; // idle, swinging, shooting, reeling
        this.direction = 1; // 1: 右, -1: 左

        // 钩子系统
        this.hook = new Hook(x, y + 30, this);
        this.rope = new Rope(this, this.hook);

        // 摆动参数 - 简化版本，160度水平摆动（左右各80度）
        this.swingAngle = 0; // 中心位置为0度（垂直向下）
        this.swingSpeed = 0.02; // 摆动速度
        this.maxSwingAngle = Math.PI * 80 / 180; // 精确80度（左右各80度，总计160度）
        this.swingDirection = 1; // 摆动方向
        this.ropeLength = 80; // 绳索长度（固定）

        // 升级属性
        this.hookPower = 1;
        this.ropeSpeed = 1;
        this.luckMultiplier = 1;

        // 动画属性
        this.scale = 1;
        this.rotation = 0;

        // 输入处理
        this.inputEnabled = true;
        this.lastClickTime = 0;
        this.clickCooldown = 200; // 防止连击

        this.setupInput();
    }

    // 设置输入处理
    setupInput() {
        // 鼠标点击
        document.addEventListener('click', (e) => this.handleClick(e));
        document.addEventListener('touchstart', (e) => this.handleTouch(e));

        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // 防止默认触摸行为
        document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    }

    // 处理点击事件
    handleClick(e) {
        if (!this.inputEnabled) return;

        const now = Date.now();
        if (now - this.lastClickTime < this.clickCooldown) return;

        this.lastClickTime = now;
        this.shoot();
    }

    // 处理触摸事件
    handleTouch(e) {
        e.preventDefault();
        if (!this.inputEnabled) return;

        const now = Date.now();
        if (now - this.lastClickTime < this.clickCooldown) return;

        this.lastClickTime = now;
        this.shoot();
    }

    // 处理键盘事件
    handleKeyDown(e) {
        if (!this.inputEnabled) return;

        switch (e.key) {
            case ' ':
            case 'Enter':
                e.preventDefault();
                this.shoot();
                break;
        }
    }

    // 更新玩家
    update(deltaTime) {
        switch (this.state) {
            case 'idle':
                this.updateIdle(deltaTime);
                break;
            case 'swinging':
                this.updateSwinging(deltaTime);
                break;
            case 'shooting':
                this.updateShooting(deltaTime);
                break;
            case 'reeling':
                this.updateReeling(deltaTime);
                break;
        }

        // 更新钩子和绳索
        this.hook.update(deltaTime);
        this.rope.update(deltaTime);

        // 更新动画
        this.updateAnimation(deltaTime);
    }

    // 更新待机状态
    updateIdle(deltaTime) {
        // 立即进入摆动状态，不做额外延迟
        this.state = 'swinging';
        console.log('🎮 进入摆动状态');
    }

    // 更新摆动状态 - 简化版本，基于debug.html的工作逻辑
    updateSwinging(deltaTime) {
        // 简单直接的摆动逻辑
        this.swingAngle += this.swingSpeed * this.swingDirection;

        // 边界检查和反向
        if (this.swingAngle >= this.maxSwingAngle) {
            this.swingAngle = this.maxSwingAngle;
            this.swingDirection = -1;
        } else if (this.swingAngle <= -this.maxSwingAngle) {
            this.swingAngle = -this.maxSwingAngle;
            this.swingDirection = 1;
        }

        // 计算钩子位置
        const hookX = this.x + Math.sin(this.swingAngle) * this.ropeLength;
        const hookY = this.y + 30 + Math.cos(this.swingAngle) * this.ropeLength;

        // 调试输出（减少频率）
        if (!this.lastDebugTime || Date.now() - this.lastDebugTime > 1000) {
            this.lastDebugTime = Date.now();
            console.log('🎯 摆动:', {
                '角度': (this.swingAngle * 180 / Math.PI).toFixed(1) + '°',
                '方向': this.swingDirection > 0 ? '右' : '左',
                '状态': this.state
            });
        }

        this.hook.setPosition(hookX, hookY);
        this.rope.updateEndpoints();
    }

    // 更新射击状态
    updateShooting(deltaTime) {
        // 钩子会自动处理移动
        if (this.hook.state === 'returning' || this.hook.state === 'idle') {
            this.state = 'reeling';
        }
    }

    // 更新收回状态
    updateReeling(deltaTime) {
        if (this.hook.state === 'idle') {
            this.state = 'idle';
        }
    }

    // 更新动画
    updateAnimation(deltaTime) {
        // 根据状态调整玩家外观
        switch (this.state) {
            case 'shooting':
                this.scale = 1.1;
                break;
            case 'reeling':
                this.scale = 0.95;
                break;
            default:
                this.scale = Utils.lerp(this.scale, 1, 0.1);
        }

        // 微微的呼吸动画（优化后更平滑）
        const time = Date.now() * 0.001;
        this.rotation = Math.sin(time) * 0.03; // 减少摆动幅度

        // 摆动性能监控（调试模式）
        if (this.config?.gameSettings?.debug && this.state === 'swinging') {
            this.debugSwingPerformance(deltaTime);
        }
    }

    // 摆动性能调试监控
    debugSwingPerformance(deltaTime) {
        if (!this.swingDebugData) {
            this.swingDebugData = {
                frameCount: 0,
                totalDelta: 0,
                maxDelta: 0,
                minDelta: Infinity,
                angleHistory: [],
                lastLogTime: Date.now()
            };
        }

        const debug = this.swingDebugData;
        debug.frameCount++;
        debug.totalDelta += deltaTime;
        debug.maxDelta = Math.max(debug.maxDelta, deltaTime);
        debug.minDelta = Math.min(debug.minDelta, deltaTime);
        debug.angleHistory.push(this.swingAngle);

        // 保持最近100帧的数据
        if (debug.angleHistory.length > 100) {
            debug.angleHistory.shift();
        }

        // 每5秒输出一次调试信息
        const now = Date.now();
        if (now - debug.lastLogTime > 5000) {
            const avgDelta = debug.totalDelta / debug.frameCount;
            const avgFPS = 1000 / avgDelta;

            console.log('🎯 摆动性能报告:', {
                '平均FPS': avgFPS.toFixed(1),
                '最大帧时': debug.maxDelta.toFixed(2) + 'ms',
                '最小帧时': debug.minDelta.toFixed(2) + 'ms',
                '当前角度': (this.swingAngle * 180 / Math.PI).toFixed(1) + '°',
                '角度精度': this.swingAngleInt + '/' + this.swingPrecision,
                '绳索长度': this.ropeLength
            });

            // 重置计数器
            debug.frameCount = 0;
            debug.totalDelta = 0;
            debug.maxDelta = 0;
            debug.minDelta = Infinity;
            debug.lastLogTime = now;
        }
    }

    // 发射钩子
    shoot() {
        if (this.state === 'swinging' && this.hook.state === 'idle') {
            this.state = 'shooting';
            this.hook.shoot(this.swingAngle, this.ropeSpeed);

            // 播放发射音效
            if (window.audioManager) {
                window.audioManager.playSound('hook_shoot');
            }

            // 创建发射效果
            this.createShootEffect();
        }
    }

    // 创建发射效果
    createShootEffect() {
        const particles = [];
        for (let i = 0; i < 5; i++) {
            const angle = this.swingAngle + (Math.random() - 0.5) * 0.5;
            const speed = Utils.randomBetween(2, 5);
            const particle = Utils.createParticle(
                this.hook.x, this.hook.y,
                Math.sin(angle) * speed,
                Math.cos(angle) * speed,
                15,
                '#FFD700',
                3
            );
            particles.push(particle);
        }

        // 添加到游戏的粒子系统中
        if (window.game && window.game.particleSystem) {
            window.game.particleSystem.addParticles(particles);
        }

        // 调试信息：显示发射角度
        if (this.config?.gameSettings?.debug) {
            console.log('🎯 发射! 角度:', (this.swingAngle * 180 / Math.PI).toFixed(1) + '°',
                       '方向:', this.swingDirection > 0 ? '右' : '左');
        }
    }

    // 绘制玩家
    draw(ctx) {
        ctx.save();

        // 移动到玩家位置
        ctx.translate(this.x, this.y);
        ctx.scale(this.scale, this.scale);
        ctx.rotate(this.rotation);

        // 绘制玩家身体
        this.drawBody(ctx);

        // 绘制玩家头部
        this.drawHead(ctx);

        ctx.restore();

        // 绘制绳索
        this.rope.draw(ctx);

        // 绘制钩子
        this.hook.draw(ctx);
    }

    // 绘制身体
    drawBody(ctx) {
        // 身体
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-8, -5, 16, 25);

        // 手臂
        ctx.fillStyle = '#DEB887';
        ctx.fillRect(-12, -5, 6, 15);
        ctx.fillRect(6, -5, 6, 15);

        // 腿
        ctx.fillStyle = '#000080';
        ctx.fillRect(-6, 20, 5, 15);
        ctx.fillRect(1, 20, 5, 15);
    }

    // 绘制头部
    drawHead(ctx) {
        // 头部
        ctx.fillStyle = '#DEB887';
        ctx.beginPath();
        ctx.arc(0, -15, 8, 0, Math.PI * 2);
        ctx.fill();

        // 帽子
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(-10, -25, 20, 8);
        ctx.beginPath();
        ctx.arc(0, -21, 6, Math.PI, 0);
        ctx.fill();

        // 眼睛
        ctx.fillStyle = '#000000';
        ctx.fillRect(-3, -17, 1, 1);
        ctx.fillRect(2, -17, 1, 1);

        // 微笑
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, -13, 3, 0, Math.PI);
        ctx.stroke();
    }

    // 设置升级属性
    setUpgrades(upgrades) {
        this.hookPower = upgrades.hookPower || 1;
        this.ropeSpeed = upgrades.ropeSpeed || 1;
        this.luckMultiplier = upgrades.luck || 1;

        // 更新钩子属性
        this.hook.setPower(this.hookPower);
        this.rope.setSpeed(this.ropeSpeed);
    }

    // 启用/禁用输入
    setInputEnabled(enabled) {
        this.inputEnabled = enabled;
    }

    // 重置玩家状态
    reset() {
        this.state = 'idle';
        // 重置摆动状态
        this.swingAngle = 0;
        this.swingDirection = 1;
        this.direction = 1;

        // 确保钩子回到正确位置
        this.hook.reset();
        this.rope.reset();

        // 立即设置初始摆动位置
        this.hook.setPosition(this.x, this.y + 30 + this.ropeLength);
        console.log('🔄 玩家状态已重置，摆动功能重新启动');
    }
}

// 钩子类
class Hook extends PhysicsObject {
    constructor(x, y, player) {
        super(x, y, 8, 0.5);

        this.player = player;
        this.state = 'idle'; // idle, extending, retracting, returning
        this.type = 'hook';

        // 钩子属性
        this.power = 1;
        this.maxLength = 1000; // 增加最大长度
        this.extendSpeed = 5;
        this.retractSpeed = 3;

        // 抓取的物品
        this.grabbedItem = null;
        this.grabOffset = { x: 0, y: 0 };

        // 视觉属性
        this.color = '#C0C0C0';
        this.strokeColor = '#808080';

        // 物理设置
        this.applyGravity = false;
        this.collisionEnabled = true;
        this.onCollision = this.handleCollision.bind(this);
    }

    // 设置钩子威力
    setPower(power) {
        this.power = power;
        this.maxWeight = power * 2; // 可抓取的最大重量
    }

    // 设置钩子位置
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }

    // 发射钩子
    shoot(angle, speedMultiplier = 1) {
        if (this.state === 'idle') {
            this.state = 'extending';

            // 优化后的发射方向和速度计算
            const speed = this.extendSpeed * speedMultiplier;

            // 确保角度在有效范围内（-80度到+80度）
            const clampedAngle = Utils.clamp(angle, -Math.PI * 80 / 180, Math.PI * 80 / 180);

            this.vx = Math.sin(clampedAngle) * speed;
            this.vy = Math.cos(clampedAngle) * speed;

            this.applyGravity = true;

            // 调试信息
            if (this.player.config?.gameSettings?.debug) {
                console.log('🚀 钩子发射:', {
                    '原始角度': (angle * 180 / Math.PI).toFixed(1) + '°',
                    '限制后角度': (clampedAngle * 180 / Math.PI).toFixed(1) + '°',
                    '速度倍数': speedMultiplier,
                    '发射速度': speed,
                    'vx': this.vx.toFixed(2),
                    'vy': this.vy.toFixed(2)
                });
            }
        }
    }

    // 更新钩子
    update(deltaTime) {
        switch (this.state) {
            case 'extending':
                this.updateExtending();
                break;
            case 'retracting':
                this.updateRetracting();
                break;
            case 'returning':
                this.updateReturning();
                break;
        }

        // 更新被抓取的物品位置
        if (this.grabbedItem) {
            this.updateGrabbedItem();
        }

        // 检查是否超出最大长度
        this.checkMaxLength();
    }

    // 更新延伸状态
    updateExtending() {
        // 检查是否撞到屏幕边界（立即返回）
        const canvas = this.player.game?.canvas || { width: 800, height: 600 };

        if (this.x <= 10 || this.x >= canvas.width - 10 || this.y >= canvas.height - 10) {
            console.log(`🚧 钩子触达边界: x=${this.x.toFixed(1)}, y=${this.y.toFixed(1)}, 边界: ${canvas.width}x${canvas.height}`);
            this.startRetracting();
        }
    }

    // 更新收缩状态
    updateRetracting() {
        // 目标位置：矿工正下方30像素处
        const targetX = this.player.x;
        const targetY = this.player.y + 30;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // 增加容差，但确保不会卡住
        if (distance > 3) {
            const speed = this.retractSpeed * (this.grabbedItem ? 0.7 : 1);
            this.vx = (dx / distance) * speed;
            this.vy = (dy / distance) * speed;

            // 防止过度收缩：如果钩子已经在矿工上方，强制停止
            if (this.y <= this.player.y + 25) {
                this.x = targetX;
                this.y = targetY;
                this.returnToPlayer();
            }
        } else {
            // 确保钩子精确到达目标位置
            this.x = targetX;
            this.y = targetY;
            this.vx = 0;
            this.vy = 0;
            this.returnToPlayer();
        }
    }

    // 更新返回状态
    updateReturning() {
        this.updateRetracting();
    }

    // 更新被抓取物品的位置
    updateGrabbedItem() {
        if (this.grabbedItem) {
            // 物品跟随钩子，考虑偏移
            this.grabbedItem.x = this.x + this.grabOffset.x;
            this.grabbedItem.y = this.y + this.grabOffset.y;

            // 减少物品的速度，模拟被拖拽的效果
            this.grabbedItem.vx = this.vx * 0.8;
            this.grabbedItem.vy = this.vy * 0.8;
        }
    }

    // 检查最大长度
    checkMaxLength() {
        const dx = this.x - this.player.x;
        const dy = this.y - (this.player.y + 30);
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance >= this.maxLength && this.state === 'extending') {
            this.startRetracting();
        }
    }

    // 开始收缩
    startRetracting() {
        this.state = 'retracting';
        this.applyGravity = false;
        this.vx = 0;
        this.vy = 0;
    }

    // 返回玩家
    returnToPlayer() {
        this.state = 'returning';

        // 处理抓取的物品
        if (this.grabbedItem) {
            this.processGrabbedItem();
        } else {
            // 空手返回时，获得上一次的金币数
            if (window.game && window.game.lastEarnedMoney > 0) {
                window.game.addMoney(window.game.lastEarnedMoney);
                console.log(`💰 空手返回，获得上次金币: ${window.game.lastEarnedMoney}`);
            }
        }

        // 重置钩子
        this.reset();
    }

    // 处理被抓取的物品
    processGrabbedItem() {
        if (this.grabbedItem) {
            const item = this.grabbedItem;

            // 播放获取音效
            if (window.audioManager) {
                window.audioManager.playSound('item_collect');
            }

            // 添加分数和金币
            if (window.game) {
                window.game.addScore(item.value);

                // 新的金币获得机制：当前抓手中矿物的金币价值
                const earnedMoney = Math.floor(item.value * 0.1);
                window.game.addMoney(earnedMoney);

                // 记录这次获得的金币数，供下次空手时使用
                window.game.lastEarnedMoney = earnedMoney;

                console.log(`💰 获得金币: ${earnedMoney} (基于物品价值: ${item.value})`);

                // 更新统计
                window.game.updateStatistics(item);

                // 特殊物品处理
                this.handleSpecialItem(item);
            }

            // 创建收集效果
            this.createCollectEffect(item);

            // 移除物品
            if (window.game && window.game.items) {
                const index = window.game.items.indexOf(item);
                if (index > -1) {
                    window.game.items.splice(index, 1);
                }
            }

            this.grabbedItem = null;
        }
    }

    // 处理特殊物品
    handleSpecialItem(item) {
        switch (item.type) {
            case 'dynamite':
                this.explodeDynamite(item);
                break;
            case 'mystery_bag':
                this.openMysteryBag(item);
                break;
            case 'treasure_chest':
                this.openTreasureChest(item);
                break;
        }
    }

    // 爆炸炸药
    explodeDynamite(dynamite) {
        const explosionRadius = 100 * this.power;

        // 找到爆炸范围内的物品
        if (window.game && window.game.items) {
            window.game.items.forEach(item => {
                const distance = Utils.distance(dynamite.x, dynamite.y, item.x, item.y);
                if (distance <= explosionRadius && item !== dynamite) {
                    // 自动收集爆炸范围内的物品
                    window.game.addScore(item.value);
                    window.game.addMoney(Math.floor(item.value * 0.1));

                    // 创建爆炸效果
                    item.explode();
                }
            });

            // 移除爆炸范围内的物品
            window.game.items = window.game.items.filter(item => {
                const distance = Utils.distance(dynamite.x, dynamite.y, item.x, item.y);
                return distance > explosionRadius || item === dynamite;
            });
        }

        // 创建爆炸效果
        dynamite.explode();
    }

    // 打开神秘袋
    openMysteryBag(bag) {
        const bonusValue = Utils.randomInt(100, 500);
        if (window.game) {
            window.game.addScore(bonusValue);
            window.game.addMoney(Math.floor(bonusValue * 0.2));
        }

        // 显示奖励消息
        if (window.game && window.game.showMessage) {
            window.game.showMessage(`神秘奖励: +${bonusValue}分!`);
        }
    }

    // 打开宝箱
    openTreasureChest(chest) {
        const bonusMultiplier = Utils.randomBetween(1.5, 3);
        const bonusValue = Math.floor(chest.value * bonusMultiplier);

        if (window.game) {
            window.game.addScore(bonusValue - chest.value); // 额外奖励
            window.game.addMoney(Math.floor(bonusValue * 0.3));
        }

        // 显示奖励消息
        if (window.game && window.game.showMessage) {
            window.game.showMessage(`宝箱奖励: +${bonusValue}分!`);
        }
    }

    // 创建收集效果
    createCollectEffect(item) {
        const particles = [];
        for (let i = 0; i < 15; i++) {
            const angle = (i / 15) * Math.PI * 2;
            const speed = Utils.randomBetween(3, 8);
            const particle = Utils.createParticle(
                item.x, item.y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                30,
                item.color,
                Utils.randomBetween(2, 5)
            );
            particles.push(particle);
        }

        // 添加到粒子系统
        if (window.game && window.game.particleSystem) {
            window.game.particleSystem.addParticles(particles);
        }
    }

    // 处理碰撞 - 修复抓取机制，允许钩子继续伸长
    handleCollision(other) {
        if (other instanceof GameItem && !other.grabbed && !this.grabbedItem) {
            // 只要碰到就能抓取
            this.grabItem(other);

            // 抓取物品后立即开始收回，不管之前的状态
            this.startRetracting();

            console.log(`🎣 钩子抓取了 ${other.config.name}!`);
        }
    }

    // 抓取物品
    grabItem(item) {
        this.grabbedItem = item;
        item.onGrabbed();

        // 计算抓取偏移
        this.grabOffset.x = item.x - this.x;
        this.grabOffset.y = item.y - this.y;

        // 播放抓取音效
        if (window.audioManager) {
            window.audioManager.playSound('hook_grab');
        }
    }

    // 绘制钩子
    draw(ctx) {
        ctx.save();

        // 绘制钩子主体
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.strokeColor;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 绘制钩子的尖
        ctx.fillStyle = this.strokeColor;
        ctx.beginPath();
        ctx.moveTo(this.x - 3, this.y + this.radius);
        ctx.lineTo(this.x + 3, this.y + this.radius);
        ctx.lineTo(this.x, this.y + this.radius + 8);
        ctx.closePath();
        ctx.fill();

        // 如果有抓取的物品，绘制连接线
        if (this.grabbedItem) {
            ctx.strokeStyle = '#666666';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.grabbedItem.x, this.grabbedItem.y);
            ctx.stroke();
        }

        ctx.restore();
    }

    // 重置钩子
    reset() {
        this.state = 'idle';
        this.x = this.player.x;
        this.y = this.player.y + 30;
        this.vx = 0;
        this.vy = 0;
        this.applyGravity = false;
        this.grabbedItem = null;
        this.grabOffset = { x: 0, y: 0 };
    }
}

// 绳索类
class Rope {
    constructor(player, hook) {
        this.player = player;
        this.hook = hook;
        this.segments = [];
        this.segmentCount = 20;
        this.color = '#8B4513';
        this.width = 2;

        this.speed = 1;
        this.createSegments();
    }

    // 创建绳索段
    createSegments() {
        this.segments = [];
        for (let i = 0; i < this.segmentCount; i++) {
            this.segments.push({
                x: this.player.x,
                y: this.player.y + 30,
                targetX: this.player.x,
                targetY: this.player.y + 30
            });
        }
    }

    // 设置绳索速度
    setSpeed(speed) {
        this.speed = speed;
    }

    // 更新绳索
    update(deltaTime) {
        this.updateSegments();
    }

    // 更新绳索段
    updateSegments() {
        const startX = this.player.x;
        const startY = this.player.y + 30;
        const endX = this.hook.x;
        const endY = this.hook.y;

        // 严格的绳索长度约束 - 确保绳索总长度精确等于player.ropeLength
        const currentLength = Math.sqrt(
            (endX - startX) ** 2 + (endY - startY) ** 2
        );

        // 如果当前长度与预期不符，进行调整（仅在摆动状态下）
        let adjustedEndX = endX;
        let adjustedEndY = endY;

        if (this.hook.state === 'idle' && this.player.state === 'swinging') {
            const targetLength = this.player.ropeLength;
            if (Math.abs(currentLength - targetLength) > 0.01) {
                const ratio = targetLength / currentLength;
                const deltaX = endX - startX;
                const deltaY = endY - startY;
                adjustedEndX = startX + deltaX * ratio;
                adjustedEndY = startY + deltaY * ratio;

                // 更新钩子位置以保持精确长度
                this.hook.setPosition(adjustedEndX, adjustedEndY);
            }
        }

        // 计算每段的目标位置
        for (let i = 0; i < this.segments.length; i++) {
            const ratio = (i + 1) / this.segments.length;
            this.segments[i].targetX = Utils.lerp(startX, adjustedEndX, ratio);
            this.segments[i].targetY = Utils.lerp(startY, adjustedEndY, ratio);

            // 更平滑的移动到目标位置，提升视觉效果
            const lerpSpeed = this.hook.state === 'idle' ? 0.4 : 0.2;
            this.segments[i].x = Utils.lerp(this.segments[i].x, this.segments[i].targetX, lerpSpeed);
            this.segments[i].y = Utils.lerp(this.segments[i].y, this.segments[i].targetY, lerpSpeed);
        }
    }

    // 更新端点
    updateEndpoints() {
        // 当钩子在摆动时调用
        if (this.hook.state === 'idle') {
            this.updateSegments();
        }
    }

    // 绘制绳索
    draw(ctx) {
        if (this.segments.length === 0) return;

        ctx.save();
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.width;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(this.player.x, this.player.y + 30);

        // 绘制平滑的绳索
        for (let i = 0; i < this.segments.length; i++) {
            ctx.lineTo(this.segments[i].x, this.segments[i].y);
        }

        ctx.lineTo(this.hook.x, this.hook.y);
        ctx.stroke();

        ctx.restore();
    }

    // 重置绳索
    reset() {
        this.createSegments();
    }
}

// 导出类
window.Player = Player;
window.Hook = Hook;
window.Rope = Rope;