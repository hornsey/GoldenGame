// 物理引擎和碰撞检测系统
class PhysicsEngine {
    constructor(gravity = 0.5, friction = 0.98) {
        this.gravity = gravity;
        this.friction = friction;
        this.objects = [];
        this.constraints = [];
    }

    // 添加物理对象
    addObject(obj) {
        if (!this.objects.includes(obj)) {
            this.objects.push(obj);
        }
    }

    // 移除物理对象
    removeObject(obj) {
        const index = this.objects.indexOf(obj);
        if (index > -1) {
            this.objects.splice(index, 1);
        }
    }

    // 添加约束
    addConstraint(constraint) {
        this.constraints.push(constraint);
    }

    // 更新物理系统
    update() {
        // 更新所有物理对象
        this.objects.forEach(obj => {
            if (obj.isPhysicsEnabled) {
                this.updateObject(obj);
            }
        });

        // 处理约束
        this.constraints.forEach(constraint => {
            this.solveConstraint(constraint);
        });

        // 碰撞检测
        this.detectCollisions();
    }

    // 更新单个物理对象
    updateObject(obj) {
        if (!obj.isStatic) {
            // 应用重力
            if (obj.applyGravity) {
                obj.vy += this.gravity;
            }

            // 应用摩擦力
            obj.vx *= this.friction;
            obj.vy *= this.friction;

            // 更新位置
            obj.x += obj.vx;
            obj.y += obj.vy;

            // 边界检测
            this.handleBoundaries(obj);
        }
    }

    // 边界处理
    handleBoundaries(obj) {
        if (obj.boundaryCheck) {
            const bounds = obj.bounds || { x: 0, y: 0, width: 800, height: 600 };

            // 左右边界
            if (obj.x - obj.radius < bounds.x) {
                obj.x = bounds.x + obj.radius;
                obj.vx = -obj.vx * obj.restitution;
            } else if (obj.x + obj.radius > bounds.x + bounds.width) {
                obj.x = bounds.x + bounds.width - obj.radius;
                obj.vx = -obj.vx * obj.restitution;
            }

            // 上下边界
            if (obj.y - obj.radius < bounds.y) {
                obj.y = bounds.y + obj.radius;
                obj.vy = -obj.vy * obj.restitution;
            } else if (obj.y + obj.radius > bounds.y + bounds.height) {
                obj.y = bounds.y + bounds.height - obj.radius;
                obj.vy = -obj.vy * obj.restitution;

                // 触地停止
                if (Math.abs(obj.vy) < 0.5) {
                    obj.vy = 0;
                    obj.onGround = true;
                }
            }
        }
    }

    // 碰撞检测
    detectCollisions() {
        for (let i = 0; i < this.objects.length; i++) {
            for (let j = i + 1; j < this.objects.length; j++) {
                const objA = this.objects[i];
                const objB = this.objects[j];

                if (this.checkCollision(objA, objB)) {
                    this.resolveCollision(objA, objB);
                }
            }
        }
    }

    // 检查两个对象是否碰撞
    checkCollision(objA, objB) {
        if (!objA.collisionEnabled || !objB.collisionEnabled) {
            return false;
        }

        const dx = objA.x - objB.x;
        const dy = objA.y - objB.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = objA.radius + objB.radius;

        return distance < minDistance;
    }

    // 解决碰撞
    resolveCollision(objA, objB) {
        const dx = objA.x - objB.x;
        const dy = objA.y - objB.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance === 0) return; // 避免除零

        const minDistance = objA.radius + objB.radius;
        const overlap = minDistance - distance;

        // 分离对象
        const separationX = (dx / distance) * overlap * 0.5;
        const separationY = (dy / distance) * overlap * 0.5;

        if (!objA.isStatic) {
            objA.x += separationX;
            objA.y += separationY;
        }

        if (!objB.isStatic) {
            objB.x -= separationX;
            objB.y -= separationY;
        }

        // 计算碰撞响应
        if (!objA.isStatic || !objB.isStatic) {
            this.calculateCollisionResponse(objA, objB, dx, dy, distance);
        }

        // 触发碰撞事件
        if (objA.onCollision) objA.onCollision(objB);
        if (objB.onCollision) objB.onCollision(objA);
    }

    // 计算碰撞响应
    calculateCollisionResponse(objA, objB, dx, dy, distance) {
        const nx = dx / distance;
        const ny = dy / distance;

        // 相对速度
        const dvx = objA.vx - objB.vx;
        const dvy = objA.vy - objB.vy;

        // 相对速度在法线方向的分量
        const dvn = dvx * nx + dvy * ny;

        // 如果对象正在分离，不需要处理
        if (dvn > 0) return;

        // 弹性系数
        const e = Math.min(objA.restitution, objB.restitution);

        // 冲量大小
        const j = -(1 + e) * dvn / (1/objA.mass + 1/objB.mass);

        // 应用冲量
        if (!objA.isStatic) {
            objA.vx += j * nx / objA.mass;
            objA.vy += j * ny / objA.mass;
        }

        if (!objB.isStatic) {
            objB.vx -= j * nx / objB.mass;
            objB.vy -= j * ny / objB.mass;
        }
    }

    // 解决约束
    solveConstraint(constraint) {
        switch (constraint.type) {
            case 'rope':
                this.solveRopeConstraint(constraint);
                break;
            case 'spring':
                this.solveSpringConstraint(constraint);
                break;
            case 'distance':
                this.solveDistanceConstraint(constraint);
                break;
        }
    }

    // 绳索约束
    solveRopeConstraint(constraint) {
        const { objA, objB, length } = constraint;

        const dx = objB.x - objA.x;
        const dy = objB.y - objA.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > length) {
            const difference = distance - length;
            const ratio = difference / distance / 2;

            const offsetX = dx * ratio;
            const offsetY = dy * ratio;

            if (!objA.isStatic) {
                objA.x += offsetX;
                objA.y += offsetY;
            }

            if (!objB.isStatic) {
                objB.x -= offsetX;
                objB.y -= offsetY;
            }
        }
    }

    // 弹簧约束
    solveSpringConstraint(constraint) {
        const { objA, objB, restLength, stiffness, damping } = constraint;

        const dx = objB.x - objA.x;
        const dy = objB.y - objA.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance === 0) return;

        const force = (distance - restLength) * stiffness;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;

        // 阻尼
        const dvx = objB.vx - objA.vx;
        const dvy = objB.vy - objA.vy;
        const dampingFx = dvx * damping;
        const dampingFy = dvy * damping;

        if (!objA.isStatic) {
            objA.vx += (fx + dampingFx) / objA.mass;
            objA.vy += (fy + dampingFy) / objA.mass;
        }

        if (!objB.isStatic) {
            objB.vx -= (fx + dampingFx) / objB.mass;
            objB.vy -= (fy + dampingFy) / objB.mass;
        }
    }

    // 距离约束
    solveDistanceConstraint(constraint) {
        const { objA, objB, distance: targetDistance } = constraint;

        const dx = objB.x - objA.x;
        const dy = objB.y - objA.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance === 0) return;

        const difference = targetDistance - distance;
        const ratio = difference / distance / 2;

        const offsetX = dx * ratio;
        const offsetY = dy * ratio;

        if (!objA.isStatic) {
            objA.x -= offsetX;
            objA.y -= offsetY;
        }

        if (!objB.isStatic) {
            objB.x += offsetX;
            objB.y += offsetY;
        }
    }
}

// 物理对象基类
class PhysicsObject {
    constructor(x, y, radius = 10, mass = 1) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = radius;
        this.mass = mass;

        // 物理属性
        this.isPhysicsEnabled = true;
        this.isStatic = false;
        this.applyGravity = true;
        this.boundaryCheck = true;
        this.collisionEnabled = true;
        this.restitution = 0.8; // 弹性系数
        this.onGround = false;

        // 边界
        this.bounds = null;

        // 碰撞回调
        this.onCollision = null;
    }

    // 应用力
    applyForce(fx, fy) {
        this.vx += fx / this.mass;
        this.vy += fy / this.mass;
    }

    // 应用冲量
    applyImpulse(ix, iy) {
        this.vx += ix / this.mass;
        this.vy += iy / this.mass;
    }

    // 设置速度
    setVelocity(vx, vy) {
        this.vx = vx;
        this.vy = vy;
    }

    // 设置位置
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }

    // 获取速度大小
    getSpeed() {
        return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    }

    // 获取动能
    getKineticEnergy() {
        return 0.5 * this.mass * (this.vx * this.vx + this.vy * this.vy);
    }
}

// 绳索约束
class RopeConstraint {
    constructor(objA, objB, length) {
        this.type = 'rope';
        this.objA = objA;
        this.objB = objB;
        this.length = length;
    }
}

// 弹簧约束
class SpringConstraint {
    constructor(objA, objB, restLength, stiffness = 0.1, damping = 0.01) {
        this.type = 'spring';
        this.objA = objA;
        this.objB = objB;
        this.restLength = restLength;
        this.stiffness = stiffness;
        this.damping = damping;
    }
}

// 距离约束
class DistanceConstraint {
    constructor(objA, objB, distance) {
        this.type = 'distance';
        this.objA = objA;
        this.objB = objB;
        this.distance = distance;
    }
}

// 碰撞检测工具
class CollisionDetector {
    // 点与圆的碰撞
    static pointCircle(px, py, cx, cy, radius) {
        return Utils.distance(px, py, cx, cy) <= radius;
    }

    // 点与矩形的碰撞
    static pointRect(px, py, rx, ry, rw, rh) {
        return Utils.pointInRect(px, py, rx, ry, rw, rh);
    }

    // 圆与圆的碰撞
    static circleCircle(c1x, c1y, r1, c2x, c2y, r2) {
        return Utils.circleCollision(c1x, c1y, r1, c2x, c2y, r2);
    }

    // 圆与矩形的碰撞
    static circleRect(cx, cy, radius, rx, ry, rw, rh) {
        const closestX = Utils.clamp(cx, rx, rx + rw);
        const closestY = Utils.clamp(cy, ry, ry + rh);
        return Utils.distance(cx, cy, closestX, closestY) <= radius;
    }

    // 矩形与矩形的碰撞
    static rectRect(r1x, r1y, r1w, r1h, r2x, r2y, r2w, r2h) {
        return Utils.rectCollision(r1x, r1y, r1w, r1h, r2x, r2y, r2w, r2h);
    }

    // 线段与圆的碰撞
    static lineCircle(x1, y1, x2, y2, cx, cy, radius) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const fx = x1 - cx;
        const fy = y1 - cy;

        const a = dx * dx + dy * dy;
        const b = 2 * (fx * dx + fy * dy);
        const c = (fx * fx + fy * fy) - radius * radius;

        const discriminant = b * b - 4 * a * c;

        if (discriminant < 0) return false;

        const discriminantSqrt = Math.sqrt(discriminant);
        const t1 = (-b - discriminantSqrt) / (2 * a);
        const t2 = (-b + discriminantSqrt) / (2 * a);

        return (t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1) ||
               (t1 < 0 && t2 > 1);
    }

    // 射线检测
    static raycast(startX, startY, dirX, dirY, objects, maxDistance = Infinity) {
        const hits = [];

        objects.forEach(obj => {
            const hit = this.rayCircle(startX, startY, dirX, dirY, obj.x, obj.y, obj.radius);
            if (hit && hit.distance <= maxDistance) {
                hits.push({ object: obj, ...hit });
            }
        });

        hits.sort((a, b) => a.distance - b.distance);
        return hits;
    }

    // 射线与圆的检测
    static rayCircle(startX, startY, dirX, dirY, cx, cy, radius) {
        const dx = startX - cx;
        const dy = startY - cy;

        const a = dirX * dirX + dirY * dirY;
        const b = 2 * (dx * dirX + dy * dirY);
        const c = dx * dx + dy * dy - radius * radius;

        const discriminant = b * b - 4 * a * c;

        if (discriminant < 0) return null;

        const t = (-b - Math.sqrt(discriminant)) / (2 * a);

        if (t >= 0) {
            return {
                distance: t,
                x: startX + dirX * t,
                y: startY + dirY * t
            };
        }

        return null;
    }
}

// 导出类
window.PhysicsEngine = PhysicsEngine;
window.PhysicsObject = PhysicsObject;
window.RopeConstraint = RopeConstraint;
window.SpringConstraint = SpringConstraint;
window.DistanceConstraint = DistanceConstraint;
window.CollisionDetector = CollisionDetector;