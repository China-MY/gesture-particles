/**
 * 主程序入口
 * 负责初始化场景、UI事件绑定与渲染循环
 */

let scene, camera, renderer;
let particleSystem;
let handTracker;
let clock;

// 启动初始化
window.addEventListener('DOMContentLoaded', init);

function init() {
    // 1. Three.js 场景初始化
    const container = document.getElementById('canvas-container');
    
    scene = new THREE.Scene();
    // 添加一点迷雾增加深度感
    scene.fog = new THREE.FogExp2(0x000000, 0.02);
    
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 性能优化
    container.appendChild(renderer.domElement);
    
    clock = new THREE.Clock();
    
    // 2. 粒子系统初始化
    particleSystem = new ParticleSystem(scene);
    
    // 3. 手势追踪初始化
    handTracker = new HandTracker();
    // 延迟一点启动摄像头，避免阻塞 UI 初始化
    setTimeout(() => handTracker.start(), 500);
    
    // 4. 事件监听
    window.addEventListener('resize', onWindowResize, false);
    setupUI();
    
    // 5. 开始循环
    animate();
}

function setupUI() {
    // 模型切换
    const modelBtns = document.querySelectorAll('.model-btn');
    modelBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // 移除 active
            modelBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const modelName = e.target.getAttribute('data-model');
            particleSystem.setShape(modelName);
        });
    });
    
    // 颜色选择
    const colorPicker = document.getElementById('color-picker');
    colorPicker.addEventListener('input', (e) => {
        particleSystem.setColor(e.target.value);
    });
    
    // 全屏
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
            });
            fullscreenBtn.innerText = "退出全屏";
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                fullscreenBtn.innerText = "全屏模式";
            }
        }
    });
    
    // 监听全屏变化事件，处理 ESC 退出情况
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) {
            fullscreenBtn.innerText = "全屏模式";
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    const deltaTime = clock.getDelta();
    const gestureScale = handTracker.getScale();
    
    // 更新粒子
    if (particleSystem) {
        particleSystem.update(deltaTime, gestureScale);
    }
    
    renderer.render(scene, camera);
}
