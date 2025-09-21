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

        // 摆动参数
        this.swingAngle = 0;
        this.swingSpeed = 0.02;
        this.maxSwingAngle = Math.PI; // 180度 (改为180度全循环)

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
        // 钩子连续180度循环摆动
        this.swingAngle += this.swingSpeed;

        // 保持角度在-PI到PI范围内（180度循环）
        if (this.swingAngle > Math.PI) {
            this.swingAngle = -Math.PI;
        } else if (this.swingAngle < -Math.PI) {
            this.swingAngle = Math.PI;
        }

        // 更新钩子位置
        const hookX = this.x + Math.sin(this.swingAngle) * 50;
        const hookY = this.y + 30;
        this.hook.setPosition(hookX, hookY);
        this.rope.updateEndpoints();

        this.state = 'swinging';
    }

    // 更新摆动状态
    updateSwinging(deltaTime) {
        // 继续连续180度循环摆动
        this.swingAngle += this.swingSpeed;

        // 保持角度在-PI到PI范围内（180度循环）
        if (this.swingAngle > Math.PI) {
            this.swingAngle = -Math.PI;
        } else if (this.swingAngle < -Math.PI) {
            this.swingAngle = Math.PI;
        }

        // 更新钩子位置
        const hookX = this.x + Math.sin(this.swingAngle) * 50;
        const hookY = this.y + 30;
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

        // 微微的呼吸动画
        this.rotation = Math.sin(Date.now() * 0.001) * 0.05;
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
        this.swingAngle = 0;
        this.direction = 1;
        this.hook.reset();
        this.rope.reset();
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

    // 发射钩子
    shoot(angle, speedMultiplier = 1) {
        if (this.state === 'idle') {
            this.state = 'extending';

            // 设置发射方向和速度
            const speed = this.extendSpeed * speedMultiplier;
            this.vx = Math.sin(angle) * speed;
            this.vy = Math.cos(angle) * speed;

            this.applyGravity = true;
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
        // 检查是否撞到屏幕边界（而不是最大长度限制）
        const canvas = this.player.game?.canvas || { width: 800, height: 600 };

        if (this.x < 0 || this.x > canvas.width || this.y > canvas.height) {
            this.startRetracting();
        }
    }

    // 更新收缩状态
    updateRetracting() {
        // 向玩家移动
        const dx = this.player.x - this.x;
        const dy = (this.player.y + 30) - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 5) {
            const speed = this.retractSpeed * (this.grabbedItem ? 0.7 : 1);
            this.vx = (dx / distance) * speed;
            this.vy = (dy / distance) * speed;
        } else {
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
                window.game.addMoney(Math.floor(item.value * 0.1));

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

    // 处理碰撞
    handleCollision(other) {
        if (this.state === 'extending' && other instanceof GameItem && !other.grabbed) {
            // 检查是否可以抓取这个物品
            if (other.mass <= this.maxWeight) {
                this.grabItem(other);
            }
            this.startRetracting();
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

        // 计算每段的目标位置
        for (let i = 0; i < this.segments.length; i++) {
            const ratio = (i + 1) / this.segments.length;
            this.segments[i].targetX = Utils.lerp(startX, endX, ratio);
            this.segments[i].targetY = Utils.lerp(startY, endY, ratio);

            // 平滑移动到目标位置
            this.segments[i].x = Utils.lerp(this.segments[i].x, this.segments[i].targetX, 0.3);
            this.segments[i].y = Utils.lerp(this.segments[i].y, this.segments[i].targetY, 0.3);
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