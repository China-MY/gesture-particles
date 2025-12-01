/**
 * 粒子系统类
 * 负责管理粒子的生成、形态切换与动画更新
 */
class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = null;
        this.geometry = null;
        this.material = null;
        this.count = 15000; // 粒子数量
        this.currentShape = 'heart';
        this.baseColor = new THREE.Color(0xff0055);
        
        // 动画参数
        this.positions = []; // 当前位置
        this.targets = [];   // 目标位置
        this.sizes = [];     // 粒子大小
        
        this.init();
    }

    /**
     * 初始化粒子系统
     */
    init() {
        this.geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(this.count * 3);
        this.targets = new Float32Array(this.count * 3);
        
        // 初始化位置（随机分布）
        for (let i = 0; i < this.count * 3; i++) {
            this.positions[i] = (Math.random() - 0.5) * 100;
            this.targets[i] = 0;
        }
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        
        // 材质
        this.material = new THREE.PointsMaterial({
            color: this.baseColor,
            size: 0.2,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particles);
        
        // 生成初始形状
        this.generateShape('heart');
    }

    /**
     * 切换模型形状
     * @param {string} shapeType 模型类型
     */
    setShape(shapeType) {
        this.currentShape = shapeType;
        this.generateShape(shapeType);
    }

    /**
     * 设置粒子颜色
     * @param {string} colorHex 16进制颜色值
     */
    setColor(colorHex) {
        this.baseColor.set(colorHex);
        this.material.color = this.baseColor;
    }

    /**
     * 根据类型生成目标点云数据
     * @param {string} type 形状类型
     */
    generateShape(type) {
        const targetPositions = [];
        
        switch(type) {
            case 'heart':
                this.createHeart(targetPositions);
                break;
            case 'flower':
                this.createFlower(targetPositions);
                break;
            case 'saturn':
                this.createSaturn(targetPositions);
                break;
            case 'buddha':
                this.createBuddha(targetPositions);
                break;
            case 'fireworks':
                this.createFireworks(targetPositions);
                break;
            default:
                this.createHeart(targetPositions);
        }
        
        // 更新目标数组
        for (let i = 0; i < this.count * 3; i++) {
            // 如果生成的点不够，循环使用
            const index = i % targetPositions.length;
            this.targets[i] = targetPositions[index];
        }
    }

    /**
     * 生成爱心形状
     */
    createHeart(positions) {
        for (let i = 0; i < this.count; i++) {
            const t = Math.random() * Math.PI * 2;
            const u = Math.random() * Math.PI * 2; // 用于增加体积厚度
            
            // 2D 心形曲线
            let x = 16 * Math.pow(Math.sin(t), 3);
            let y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
            
            // 添加随机厚度 z
            let z = (Math.random() - 0.5) * 5;
            
            // 缩放
            const scale = 0.5;
            positions.push(x * scale, y * scale, z * scale);
        }
    }

    /**
     * 生成花朵形状 (玫瑰线变体)
     */
    createFlower(positions) {
        for (let i = 0; i < this.count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            // 玫瑰线 r = cos(k * theta)
            const k = 4; // 花瓣数
            const r = 10 * Math.cos(k * theta) + 5; // +5 保证有一定的基座
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi) * 0.5; // 压扁一点
            
            positions.push(x, y, z);
        }
    }

    /**
     * 生成土星形状 (球体 + 环)
     */
    createSaturn(positions) {
        // 70% 粒子做球体，30% 做环
        const sphereCount = Math.floor(this.count * 0.7);
        const ringCount = this.count - sphereCount;
        
        // 球体
        for (let i = 0; i < sphereCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 8;
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);
            
            positions.push(x, y, z);
        }
        
        // 环
        for (let i = 0; i < ringCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const r = 12 + Math.random() * 6; // 半径 12-18
            
            const x = r * Math.cos(theta);
            const z = r * Math.sin(theta);
            const y = (Math.random() - 0.5) * 0.5; // 薄薄的一层
            
            // 稍微倾斜
            const tilt = 0.4;
            const yNew = y * Math.cos(tilt) - z * Math.sin(tilt);
            const zNew = y * Math.sin(tilt) + z * Math.cos(tilt);
            
            positions.push(x, yNew, zNew);
        }
    }

    /**
     * 生成佛像/打坐人偶形状 (抽象几何组合)
     */
    createBuddha(positions) {
        const bodyCount = Math.floor(this.count * 0.4);
        const headCount = Math.floor(this.count * 0.2);
        const baseCount = this.count - bodyCount - headCount;
        
        // 底座 (盘腿) - 扁椭球
        for (let i = 0; i < baseCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const r = 10;
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const z = r * Math.sin(phi) * Math.sin(theta);
            const y = r * Math.cos(phi) * 0.4 - 8; // 压扁并下移
            
            if (y < -8) positions.push(x, y, z);
            else i--; // 重新生成
        }
        
        // 身体 - 球体
        for (let i = 0; i < bodyCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 6;
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta) - 2;
            const z = r * Math.cos(phi);
            
            positions.push(x, y, z);
        }
        
        // 头部 - 球体
        for (let i = 0; i < headCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 3.5;
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta) + 6;
            const z = r * Math.cos(phi);
            
            positions.push(x, y, z);
        }
    }

    /**
     * 生成烟花形状 (球体爆炸态)
     */
    createFireworks(positions) {
        for (let i = 0; i < this.count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            // 随机半径，模拟爆炸散开
            const r = Math.random() * 20;
            
            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);
            
            positions.push(x, y, z);
        }
    }

    /**
     * 更新每一帧
     * @param {number} deltaTime 时间增量
     * @param {number} gestureScale 手势控制的缩放系数 (0.5 - 2.0)
     */
    update(deltaTime, gestureScale = 1.0) {
        const positions = this.geometry.attributes.position.array;
        const speed = 3.0 * deltaTime;
        
        for (let i = 0; i < this.count * 3; i += 3) {
            // 获取目标位置并应用缩放
            const tx = this.targets[i] * gestureScale;
            const ty = this.targets[i+1] * gestureScale;
            const tz = this.targets[i+2] * gestureScale;
            
            // 简单的线性插值动画
            positions[i] += (tx - positions[i]) * speed;
            positions[i+1] += (ty - positions[i+1]) * speed;
            positions[i+2] += (tz - positions[i+2]) * speed;
            
            // 添加微小的随机扰动 (布朗运动)
            if (this.currentShape === 'fireworks') {
                positions[i] += (Math.random() - 0.5) * 0.1;
                positions[i+1] += (Math.random() - 0.5) * 0.1;
                positions[i+2] += (Math.random() - 0.5) * 0.1;
            }
        }
        
        this.geometry.attributes.position.needsUpdate = true;
        
        // 旋转整个粒子群
        this.particles.rotation.y += 0.1 * deltaTime;
    }
}
