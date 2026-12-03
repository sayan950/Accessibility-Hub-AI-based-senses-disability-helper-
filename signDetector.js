/* ============================================
   Sign Language Detector Module
   Uses MediaPipe Hands + HandGestureRecognizer
   ============================================ */

class SignLanguageDetector {
    constructor() {
        this.video = document.getElementById('sign-video');
        this.canvas = document.getElementById('sign-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.overlay = document.getElementById('sign-overlay');
        this.detectionIndicator = document.getElementById('detection-indicator');
        
        this.hands = null;
        this.camera = null;
        this.isRunning = false;
        this.recognizer = new HandGestureRecognizer();
        
        this.detectedText = '';
        this.lastLetter = '';
        this.letterHoldCount = 0;
        this.letterThreshold = 15; // frames to hold before adding letter
        this.facingMode = 'user';
        
        this.initMediaPipe();
        this.bindEvents();
    }

    initMediaPipe() {
        try {
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4/${file}`;
                }
            });

            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.5
            });

            this.hands.onResults((results) => this.onResults(results));
        } catch (e) {
            console.error('MediaPipe init error:', e);
            window.app?.showToast('MediaPipe failed to load. Using fallback mode.', 'error');
        }
    }

    bindEvents() {
        document.getElementById('btn-start-sign-camera')?.addEventListener('click', () => this.start());
        document.getElementById('btn-stop-sign-camera')?.addEventListener('click', () => this.stop());
        document.getElementById('btn-screenshot')?.addEventListener('click', () => this.takeScreenshot());
        document.getElementById('btn-flip-camera')?.addEventListener('click', () => this.flipCamera());
        document.getElementById('btn-speak-sign-text')?.addEventListener('click', () => this.speakText());
        document.getElementById('btn-add-space')?.addEventListener('click', () => this.addSpace());
        document.getElementById('btn-backspace')?.addEventListener('click', () => this.backspace());
        document.getElementById('btn-clear-sign')?.addEventListener('click', () => this.clearText());
        document.getElementById('btn-copy-sign')?.addEventListener('click', () => this.copyText());
    }

    async start() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: this.facingMode, width: 640, height: 480 }
            });

            this.video.srcObject = stream;
            await this.video.play();

            this.canvas.width = this.video.videoWidth || 640;
            this.canvas.height = this.video.videoHeight || 480;

            this.overlay.classList.add('hidden');
            this.isRunning = true;

            document.getElementById('btn-start-sign-camera').disabled = true;
            document.getElementById('btn-stop-sign-camera').disabled = false;
            document.getElementById('btn-screenshot').disabled = false;
            this.detectionIndicator.classList.add('active');

            this.processFrame();
            window.app?.showToast('Camera started successfully!', 'success');
        } catch (err) {
            console.error('Camera error:', err);
            window.app?.showToast('Cannot access camera. Please allow camera permissions.', 'error');
        }
    }

    stop() {
        this.isRunning = false;
        
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(t => t.stop());
            this.video.srcObject = null;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.overlay.classList.remove('hidden');
        this.detectionIndicator.classList.remove('active');

        document.getElementById('btn-start-sign-camera').disabled = false;
        document.getElementById('btn-stop-sign-camera').disabled = true;
        document.getElementById('btn-screenshot').disabled = true;

        window.app?.showToast('Camera stopped.', 'info');
    }

    async processFrame() {
        if (!this.isRunning) return;

        try {
            if (this.hands && this.video.readyState >= 2) {
                await this.hands.send({ image: this.video });
            }
        } catch (e) {
            console.warn('Frame processing error:', e);
        }

        requestAnimationFrame(() => this.processFrame());
    }

    onResults(results) {
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
                const landmarks = results.multiHandLandmarks[i];
                const handedness = results.multiHandedness[i];

                // Draw hand landmarks
                this.drawLandmarks(landmarks);

                // Recognize gesture
                const recognition = this.recognizer.recognize(landmarks);
                
                // Update UI
                this.updateDetectionUI(recognition, handedness);

                // Letter accumulation logic
                this.accumulateLetter(recognition);
            }

            // Update hand info
            const fingers = this.recognizer.getFingerStates(results.multiHandLandmarks[0]);
            const count = this.recognizer.countExtendedFingers(fingers);
            document.getElementById('fingers-count').textContent = count;
            document.getElementById('hand-side').textContent = 
                results.multiHandedness[0]?.label || 'Unknown';
        } else {
            document.getElementById('detected-letter').textContent = '?';
            document.getElementById('confidence-fill').style.width = '0%';
            document.getElementById('confidence-text').textContent = 'No hand detected';
            document.getElementById('gesture-name').textContent = 'None';
            document.getElementById('fingers-count').textContent = '0';
            document.getElementById('hand-side').textContent = 'None';
            this.lastLetter = '';
            this.letterHoldCount = 0;
        }

        this.ctx.restore();
    }

    drawLandmarks(landmarks) {
        // Draw connections
        const connections = [
            [0,1],[1,2],[2,3],[3,4],
            [0,5],[5,6],[6,7],[7,8],
            [0,9],[9,10],[10,11],[11,12],
            [0,13],[13,14],[14,15],[15,16],
            [0,17],[17,18],[18,19],[19,20],
            [5,9],[9,13],[13,17]
        ];

        this.ctx.strokeStyle = '#00FF88';
        this.ctx.lineWidth = 2;
        
        for (const [start, end] of connections) {
            const s = landmarks[start];
            const e = landmarks[end];
            this.ctx.beginPath();
            this.ctx.moveTo(s.x * this.canvas.width, s.y * this.canvas.height);
            this.ctx.lineTo(e.x * this.canvas.width, e.y * this.canvas.height);
            this.ctx.stroke();
        }

        // Draw points
        for (let i = 0; i < landmarks.length; i++) {
            const lm = landmarks[i];
            const x = lm.x * this.canvas.width;
            const y = lm.y * this.canvas.height;

            this.ctx.beginPath();
            this.ctx.arc(x, y, i === 0 ? 6 : (i % 4 === 0 ? 5 : 3), 0, 2 * Math.PI);
            this.ctx.fillStyle = i % 4 === 0 ? '#FF4444' : '#00AAFF';
            this.ctx.fill();
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
    }

    updateDetectionUI(recognition, handedness) {
        const letterEl = document.getElementById('detected-letter');
        const confFill = document.getElementById('confidence-fill');
        const confText = document.getElementById('confidence-text');
        const gestureEl = document.getElementById('gesture-name');

        letterEl.textContent = recognition.letter;
        confFill.style.width = recognition.confidence + '%';
        confText.textContent = `Confidence: ${recognition.confidence}%`;
        gestureEl.textContent = recognition.gesture;

        // Color based on confidence
        if (recognition.confidence > 75) {
            letterEl.style.color = '#28A745';
        } else if (recognition.confidence > 50) {
            letterEl.style.color = '#FFC107';
        } else {
            letterEl.style.color = '#DC3545';
        }
    }

    accumulateLetter(recognition) {
        if (recognition.letter === '?' || recognition.confidence < 60) {
            this.letterHoldCount = 0;
            return;
        }

        if (recognition.letter === this.lastLetter) {
            this.letterHoldCount++;
            if (this.letterHoldCount === this.letterThreshold) {
                this.addLetter(recognition.letter);
                this.letterHoldCount = 0;
            }
        } else {
            this.lastLetter = recognition.letter;
            this.letterHoldCount = 1;
        }
    }

    addLetter(letter) {
        this.detectedText += letter;
        this.updateTextDisplay();
        
        // Add to translator conversation
        if (window.liveTranslator) {
            window.liveTranslator.addToConversation('sign', letter);
        }
    }

    addSpace() {
        this.detectedText += ' ';
        this.updateTextDisplay();
    }

    backspace() {
        this.detectedText = this.detectedText.slice(0, -1);
        this.updateTextDisplay();
    }

    clearText() {
        this.detectedText = '';
        this.updateTextDisplay();
    }

    updateTextDisplay() {
        const display = document.getElementById('sign-text-output');
        if (this.detectedText) {
            display.innerHTML = this.detectedText;
        } else {
            display.innerHTML = '<span class="placeholder-text">Detected signs will appear here...</span>';
        }
    }

    speakText() {
        if (this.detectedText && window.textToSpeechModule) {
            window.textToSpeechModule.speak(this.detectedText);
        }
    }

    copyText() {
        if (this.detectedText) {
            navigator.clipboard.writeText(this.detectedText).then(() => {
                window.app?.showToast('Text copied to clipboard!', 'success');
            });
        }
    }

    takeScreenshot() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.video.videoWidth;
        tempCanvas.height = this.video.videoHeight;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.drawImage(this.video, 0, 0);
        tempCtx.drawImage(this.canvas, 0, 0);

        const link = document.createElement('a');
        link.download = `sign-capture-${Date.now()}.png`;
        link.href = tempCanvas.toDataURL();
        link.click();

        window.app?.showToast('Screenshot saved!', 'success');
    }

    async flipCamera() {
        this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
        if (this.isRunning) {
            this.stop();
            setTimeout(() => this.start(), 500);
        }
    }

    getDetectedText() {
        return this.detectedText;
    }
}

// Export
window.SignLanguageDetector = SignLanguageDetector;