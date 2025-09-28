// 工具函数库
class Utils {
    // 数学工具
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    static distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    static angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    }

    static randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 精确的角度计算工具
    static normalizeAngle(angle) {
        // 将角度标准化到 [-π, π] 范围
        while (angle > Math.PI) angle -= 2 * Math.PI;
        while (angle < -Math.PI) angle += 2 * Math.PI;
        return angle;
    }

    static radiansToDegrees(radians) {
        return radians * 180 / Math.PI;
    }

    static degreesToRadians(degrees) {
        return degrees * Math.PI / 180;
    }

    // 高精度三角函数（缓存常用值）
    static getTrignometricCache() {
        if (!this._trigCache) {
            this._trigCache = new Map();
        }
        return this._trigCache;
    }

    static fastSin(angle) {
        // 对于摆动系统的常用角度，使用缓存提升性能
        const cache = this.getTrignometricCache();
        const key = Math.round(angle * 1000); // 精确到0.001弧度

        if (cache.has(key)) {
            return cache.get(key);
        }

        const result = Math.sin(angle);
        cache.set(key, result);
        return result;
    }

    static fastCos(angle) {
        const cache = this.getTrignometricCache();
        const key = Math.round(angle * 1000) + 1000000; // 偏移避免冲突

        if (cache.has(key)) {
            return cache.get(key);
        }

        const result = Math.cos(angle);
        cache.set(key, result);
        return result;
    }

    // 清理三角函数缓存（防止内存泄漏）
    static clearTrignometricCache() {
        if (this._trigCache) {
            this._trigCache.clear();
            console.log('🧽 三角函数缓存已清理');
        }
    }

    // 获取缓存统计信息
    static getTrignometricCacheStats() {
        const cache = this.getTrignometricCache();
        return {
            size: cache.size,
            memoryEstimate: cache.size * 16 + ' bytes' // 粗略估计
        };
    }

    // 颜色工具
    static hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    static rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }

    // 时间工具
    static formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    static formatScore(score) {
        return score.toLocaleString();
    }

    // 动画工具
    static easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    static easeOut(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    static easeIn(t) {
        return t * t * t;
    }

    // 几何工具
    static pointInRect(px, py, rx, ry, rw, rh) {
        return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
    }

    static pointInCircle(px, py, cx, cy, radius) {
        return this.distance(px, py, cx, cy) <= radius;
    }

    static rectCollision(r1x, r1y, r1w, r1h, r2x, r2y, r2w, r2h) {
        return r1x < r2x + r2w && r1x + r1w > r2x &&
               r1y < r2y + r2h && r1y + r1h > r2y;
    }

    static circleCollision(c1x, c1y, r1, c2x, c2y, r2) {
        return this.distance(c1x, c1y, c2x, c2y) <= r1 + r2;
    }

    // 数组工具
    static shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    static randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    static weightedRandomChoice(items, weights) {
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;

        for (let i = 0; i < items.length; i++) {
            random -= weights[i];
            if (random <= 0) {
                return items[i];
            }
        }
        return items[items.length - 1];
    }

    // DOM工具
    static createElement(tag, className, content) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (content) element.textContent = content;
        return element;
    }

    static $(selector) {
        return document.querySelector(selector);
    }

    static $$(selector) {
        return document.querySelectorAll(selector);
    }

    // 事件工具
    static addEvent(element, event, handler) {
        element.addEventListener(event, handler);
    }

    static removeEvent(element, event, handler) {
        element.removeEventListener(event, handler);
    }

    // 设备检测
    static isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    static isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    static getScreenSize() {
        return {
            width: window.innerWidth,
            height: window.innerHeight
        };
    }

    // 存储工具
    static saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('保存数据失败:', error);
            return false;
        }
    }

    static loadFromLocalStorage(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('加载数据失败:', error);
            return defaultValue;
        }
    }

    // 性能工具
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // 画布工具
    static drawCircle(ctx, x, y, radius, fillColor, strokeColor, strokeWidth = 1) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);

        if (fillColor) {
            ctx.fillStyle = fillColor;
            ctx.fill();
        }

        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = strokeWidth;
            ctx.stroke();
        }
    }

    static drawRect(ctx, x, y, width, height, fillColor, strokeColor, strokeWidth = 1) {
        if (fillColor) {
            ctx.fillStyle = fillColor;
            ctx.fillRect(x, y, width, height);
        }

        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = strokeWidth;
            ctx.strokeRect(x, y, width, height);
        }
    }

    static drawLine(ctx, x1, y1, x2, y2, color, width = 1) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
    }

    static drawText(ctx, text, x, y, font, color, align = 'left', baseline = 'top') {
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = baseline;
        ctx.fillText(text, x, y);
    }

    // 粒子效果工具
    static createParticle(x, y, vx, vy, life, color, size) {
        return {
            x, y, vx, vy, life, maxLife: life, color, size,
            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.life--;
            },
            draw(ctx) {
                const alpha = this.life / this.maxLife;
                ctx.globalAlpha = alpha;
                Utils.drawCircle(ctx, this.x, this.y, this.size, this.color);
                ctx.globalAlpha = 1;
            },
            isDead() {
                return this.life <= 0;
            }
        };
    }

    // 音效工具
    static preloadAudio(src) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();
            audio.addEventListener('canplaythrough', () => resolve(audio));
            audio.addEventListener('error', reject);
            audio.src = src;
        });
    }

    // 图片工具
    static preloadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.addEventListener('load', () => resolve(img));
            img.addEventListener('error', reject);
            img.src = src;
        });
    }

    // 随机地图生成
    static generateRandomItems(distribution, count, bounds) {
        const items = [];
        const types = Object.keys(distribution);
        const weights = Object.values(distribution);

        for (let i = 0; i < count; i++) {
            const type = this.weightedRandomChoice(types, weights);
            const x = this.randomBetween(bounds.minX, bounds.maxX);
            const y = this.randomBetween(bounds.minY, bounds.maxY);

            items.push({
                type,
                x,
                y,
                id: `item_${i}_${Date.now()}`
            });
        }

        return items;
    }

    // 碰撞检测优化
    static spatialHash(objects, cellSize = 50) {
        const hash = new Map();

        objects.forEach(obj => {
            const cellX = Math.floor(obj.x / cellSize);
            const cellY = Math.floor(obj.y / cellSize);
            const key = `${cellX},${cellY}`;

            if (!hash.has(key)) {
                hash.set(key, []);
            }
            hash.get(key).push(obj);
        });

        return hash;
    }

    // 路径查找
    static findPath(start, end, obstacles, gridSize = 10) {
        // 简单的A*路径查找实现
        const grid = this.createGrid(obstacles, gridSize);
        return this.aStar(grid, start, end);
    }

    static createGrid(obstacles, size) {
        // 创建网格用于路径查找
        const grid = [];
        // 实现省略，根据需要添加
        return grid;
    }

    static aStar(grid, start, end) {
        // A*算法实现
        // 实现省略，根据需要添加
        return [];
    }
}

// 导出工具类
window.Utils = Utils;