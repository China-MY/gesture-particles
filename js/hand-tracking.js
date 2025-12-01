/**
 * 手势追踪类
 * 负责集成 MediaPipe Hands 并处理手势数据
 */
class HandTracker {
    constructor() {
        this.videoElement = document.getElementById('input-video');
        this.gestureScale = 1.0; // 默认缩放
        this.isTracking = false;
        this.statusText = document.getElementById('status-text');
        
        // 初始化 Hands 实例
        this.hands = new Hands({locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }});
        
        this.hands.setOptions({
            maxNumHands: 2,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });
        
        this.hands.onResults(this.onResults.bind(this));
        
        this.camera = null;
    }
    
    /**
     * 启动摄像头与识别循环
     */
    start() {
        // 使用 MediaPipe Camera Utils
        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await this.hands.send({image: this.videoElement});
            },
            width: 640,
            height: 480
        });
        
        this.camera.start()
            .then(() => {
                console.log("Camera started");
                const loading = document.getElementById('loading');
                if(loading) loading.style.display = 'none';
            })
            .catch(err => {
                console.error("Camera error:", err);
                const loading = document.getElementById('loading');
                if(loading) loading.innerText = "无法访问摄像头，请检查权限或使用 HTTPS";
            });
    }
    
    /**
     * 处理识别结果
     */
    onResults(results) {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            this.isTracking = true;
            this.statusText.innerText = "手势识别中...";
            this.statusText.style.color = "#00ff88";
            
            let distance = 0;
            
            // 策略1：如果有两只手，计算两手食指尖的距离
            if (results.multiHandLandmarks.length === 2) {
                const hand1 = results.multiHandLandmarks[0][8]; // 食指尖
                const hand2 = results.multiHandLandmarks[1][8]; // 食指尖
                
                const dx = hand1.x - hand2.x;
                const dy = hand1.y - hand2.y;
                distance = Math.sqrt(dx*dx + dy*dy);
                
                // 映射距离 (0.1 - 0.8) 到 scale (0.5 - 3.0)
                this.targetScale = this.mapRange(distance, 0.1, 0.8, 0.5, 3.0);
            } 
            // 策略2：如果只有一只手，计算拇指和食指的距离
            else {
                const hand = results.multiHandLandmarks[0];
                const thumb = hand[4];
                const index = hand[8];
                
                const dx = thumb.x - index.x;
                const dy = thumb.y - index.y;
                distance = Math.sqrt(dx*dx + dy*dy);
                
                // 单手操作范围较小 (0.05 - 0.25)
                this.targetScale = this.mapRange(distance, 0.05, 0.25, 0.5, 2.5);
            }
            
            // 简单的平滑处理
            this.gestureScale += (this.targetScale - this.gestureScale) * 0.1;
            
        } else {
            this.isTracking = false;
            this.statusText.innerText = "未检测到手势";
            this.statusText.style.color = "#ffaa00";
            // 缓慢恢复默认缩放
            this.gestureScale += (1.0 - this.gestureScale) * 0.05;
        }
    }
    
    mapRange(value, inMin, inMax, outMin, outMax) {
        // 限制输入范围
        const clampedValue = Math.max(inMin, Math.min(value, inMax));
        return (clampedValue - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    }
    
    getScale() {
        return Math.max(0.1, Math.min(5.0, this.gestureScale));
    }
}
