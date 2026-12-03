/* ============================================
   Blindness Module — FIXED VERSION
   Voice Nav, Reader, Scene, Color
   ============================================ */

class BlindnessModule {
    constructor() {
        this.voiceRec = null;
        this.voiceOn = false;
        this.colorAF = null;
        console.log('🔵 BlindnessModule: initializing...');

        try {
            this.bind();
            this.loadVoices();
            console.log('✅ BlindnessModule: ready');
        } catch (err) {
            console.error('❌ BlindnessModule init error:', err);
        }
    }

    bind() {
        // ---- Voice Navigator ----
        const voiceBtn = document.getElementById('btn-voice-start');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => {
                console.log('🎤 Voice button clicked');
                this.toggleVoice();
            });
        } else {
            console.warn('⚠️ btn-voice-start not found');
        }

        // ---- Commands Toggle ----
        const cmdToggle = document.getElementById('btn-toggle-commands');
        if (cmdToggle) {
            cmdToggle.addEventListener('click', () => this.toggleCommands());
        }

        // ---- Screen Reader ----
        const readBtn = document.getElementById('btn-read');
        if (readBtn) {
            readBtn.addEventListener('click', () => {
                console.log('📖 Read button clicked');
                this.readText();
            });
        } else {
            console.warn('⚠️ btn-read not found');
        }

        document.getElementById('btn-pause-read')?.addEventListener('click', () => {
            speechSynthesis.pause();
        });

        document.getElementById('btn-stop-read')?.addEventListener('click', () => {
            speechSynthesis.cancel();
            this.setReadButtons('idle');
        });

        document.getElementById('reader-speed')?.addEventListener('input', (e) => {
            const display = document.getElementById('rd-speed-v');
            if (display) display.textContent = e.target.value;
        });

        document.getElementById('reader-pitch')?.addEventListener('input', (e) => {
            const display = document.getElementById('rd-pitch-v');
            if (display) display.textContent = e.target.value;
        });

        // ---- Scene Describer ----
        const sceneStartBtn = document.getElementById('btn-scene-start');
        if (sceneStartBtn) {
            sceneStartBtn.addEventListener('click', () => {
                console.log('📷 Scene start clicked');
                this.startCamera('scene');
            });
        } else {
            console.warn('⚠️ btn-scene-start not found');
        }

        document.getElementById('btn-scene-capture')?.addEventListener('click', () => {
            console.log('📷 Scene capture clicked');
            this.captureScene();
        });

        document.getElementById('btn-scene-stop')?.addEventListener('click', () => {
            this.stopCamera('scene');
        });

        document.getElementById('btn-speak-scene')?.addEventListener('click', () => {
            const text = document.getElementById('scene-desc')?.innerText;
            if (text && text.length > 10 && !text.includes('appears after')) {
                Utils.speak(text);
            } else {
                Utils.toast('Capture a scene first', 'info');
            }
        });

        // ---- Color Detector ----
        const colorStartBtn = document.getElementById('btn-color-start');
        if (colorStartBtn) {
            colorStartBtn.addEventListener('click', () => {
                console.log('🎨 Color start clicked');
                this.startColorDetector();
            });
        } else {
            console.warn('⚠️ btn-color-start not found');
        }

        document.getElementById('btn-color-stop')?.addEventListener('click', () => {
            this.stopColorDetector();
        });

        document.getElementById('btn-speak-color')?.addEventListener('click', () => {
            const name = document.getElementById('color-name-display')?.textContent;
            if (name && name !== 'Point camera at objects') {
                Utils.speak('The color is ' + name);
            } else {
                Utils.toast('Start color detector first', 'info');
            }
        });

        console.log('🔵 BlindnessModule: all events bound');
    }

    // ========================================
    // VOICE COMMANDS TOGGLE
    // ========================================
    toggleCommands() {
        const body = document.getElementById('commands-body');
        const arrow = document.getElementById('commands-arrow');
        const btn = document.getElementById('btn-toggle-commands');
        if (!body || !arrow || !btn) return;

        const isOpen = body.classList.contains('open');
        if (isOpen) {
            body.classList.remove('open');
            arrow.classList.remove('rotated');
            btn.setAttribute('aria-expanded', 'false');
        } else {
            body.classList.add('open');
            arrow.classList.add('rotated');
            btn.setAttribute('aria-expanded', 'true');
        }
    }

    // ========================================
    // VOICE NAVIGATOR
    // ========================================
    toggleVoice() {
        if (this.voiceOn) {
            this.stopVoice();
            return;
        }

        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
            Utils.toast('Speech recognition not supported in this browser', 'error');
            Utils.speak('Speech recognition is not supported in this browser');
            return;
        }

        try {
            this.voiceRec = new SR();
            this.voiceRec.continuous = true;
            this.voiceRec.interimResults = false;
            this.voiceRec.lang = 'en-US';

            this.voiceRec.onresult = (e) => {
                const cmd = e.results[e.results.length - 1][0].transcript.toLowerCase().trim();
                console.log('🎤 Heard:', cmd);
                const resultEl = document.getElementById('voice-result');
                if (resultEl) resultEl.textContent = '"' + cmd + '"';
                this.processVoiceCommand(cmd);
            };

            this.voiceRec.onend = () => {
                if (this.voiceOn) {
                    try { this.voiceRec.start(); } catch (e) { /* auto-restart */ }
                }
            };

            this.voiceRec.onerror = (e) => {
                if (e.error !== 'no-speech' && e.error !== 'aborted') {
                    console.warn('🎤 Voice error:', e.error);
                }
            };

            this.voiceRec.start();
            this.voiceOn = true;

            // Update UI
            document.getElementById('btn-voice-start')?.classList.add('active');
            document.getElementById('mic-ring')?.classList.add('active');
            document.getElementById('mic-viz')?.classList.add('active');
            const label = document.getElementById('voice-label');
            if (label) label.textContent = 'Listening... say a command';

            Utils.speak('Voice navigation activated. Say help for commands.');
            Utils.toast('Voice navigation ON', 'success');

        } catch (err) {
            console.error('🎤 Voice start error:', err);
            Utils.toast('Could not start voice recognition', 'error');
        }
    }

    stopVoice() {
        if (this.voiceRec) {
            try { this.voiceRec.stop(); } catch (e) {}
        }
        this.voiceOn = false;

        document.getElementById('btn-voice-start')?.classList.remove('active');
        document.getElementById('mic-ring')?.classList.remove('active');
        document.getElementById('mic-viz')?.classList.remove('active');
        const label = document.getElementById('voice-label');
        if (label) label.textContent = 'Tap to activate voice control';

        Utils.toast('Voice navigation OFF', 'info');
    }

    processVoiceCommand(cmd) {
        if (cmd.includes('read page') || cmd.includes('read this')) {
            const section = document.querySelector('.page.active');
            if (section) Utils.speak(section.innerText.substring(0, 1000));
        }
        else if (cmd.includes('go to hearing') || cmd.includes('hearing')) {
            if (window.app) window.app.goTo('hearing');
            Utils.speak('Navigated to hearing section');
        }
        else if (cmd.includes('go to speech') || cmd.includes('speech')) {
            if (window.app) window.app.goTo('speech');
            Utils.speak('Navigated to speech section');
        }
        else if (cmd.includes('go to home') || cmd.includes('home')) {
            if (window.app) window.app.goTo('home');
            Utils.speak('Navigated to home');
        }
        else if (cmd.includes('emergency') || cmd.includes('sos')) {
            if (window.app) window.app.goTo('emergency');
            Utils.speak('Emergency section opened');
        }
        else if (cmd.includes('time') || cmd.includes('what time')) {
            Utils.speak('The time is ' + new Date().toLocaleTimeString());
        }
        else if (cmd.includes('dark mode') || cmd.includes('toggle theme')) {
            document.getElementById('ctl-theme')?.click();
            Utils.speak('Theme toggled');
        }
        else if (cmd.includes('increase font') || cmd.includes('bigger')) {
            document.getElementById('ctl-font-up')?.click();
            Utils.speak('Font size increased');
        }
        else if (cmd.includes('decrease font') || cmd.includes('smaller')) {
            document.getElementById('ctl-font-down')?.click();
            Utils.speak('Font size decreased');
        }
        else if (cmd.includes('stop')) {
            speechSynthesis.cancel();
        }
        else if (cmd.includes('help')) {
            Utils.speak('Available commands: read page, go to hearing, go to speech, home, emergency, what time, dark mode, increase font, decrease font, stop, help');
        }
        else {
            Utils.speak('Unknown command: ' + cmd + '. Say help for available commands.');
        }
    }

    // ========================================
    // SCREEN READER
    // ========================================
    readText() {
        const textarea = document.getElementById('reader-text');
        const text = textarea?.value;

        if (!text || text.trim().length === 0) {
            Utils.toast('Please enter or paste text to read', 'error');
            Utils.speak('Please enter some text first');
            return;
        }

        const speed = parseFloat(document.getElementById('reader-speed')?.value || '1');
        const pitch = parseFloat(document.getElementById('reader-pitch')?.value || '1');
        const voiceSelect = document.getElementById('reader-voice');
        const voiceIndex = voiceSelect?.value;

        // Build preview with word spans
        const preview = document.getElementById('reader-preview');
        const words = text.split(/\s+/);

        if (preview) {
            preview.innerHTML = words.map((word, i) =>
                '<span id="rw' + i + '">' + word + '</span>'
            ).join(' ');
        }

        // Cancel any existing speech
        speechSynthesis.cancel();

        // Create utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = speed;
        utterance.pitch = pitch;

        if (voiceIndex !== null && voiceIndex !== undefined) {
            const voices = speechSynthesis.getVoices();
            if (voices[voiceIndex]) {
                utterance.voice = voices[voiceIndex];
            }
        }

        // Word highlighting
        let wordIndex = 0;
        utterance.onboundary = (event) => {
            if (event.name === 'word' && wordIndex < words.length) {
                // Remove previous highlights
                document.querySelectorAll('[id^="rw"]').forEach(el => {
                    el.classList.remove('hl-word');
                });
                // Add highlight to current word
                const currentWord = document.getElementById('rw' + wordIndex);
                if (currentWord) {
                    currentWord.classList.add('hl-word');
                    currentWord.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
                wordIndex++;
            }
        };

        utterance.onstart = () => {
            console.log('📖 Reading started');
            this.setReadButtons('reading');
        };

        utterance.onend = () => {
            console.log('📖 Reading finished');
            this.setReadButtons('idle');
            // Remove all highlights
            document.querySelectorAll('[id^="rw"]').forEach(el => {
                el.classList.remove('hl-word');
            });
        };

        utterance.onerror = (err) => {
            console.error('📖 TTS error:', err);
            this.setReadButtons('idle');
        };

        speechSynthesis.speak(utterance);
        Utils.toast('Reading aloud...', 'info');
    }

    setReadButtons(state) {
        const readBtn = document.getElementById('btn-read');
        const pauseBtn = document.getElementById('btn-pause-read');
        const stopBtn = document.getElementById('btn-stop-read');

        if (state === 'reading') {
            if (readBtn) readBtn.disabled = true;
            if (pauseBtn) pauseBtn.disabled = false;
            if (stopBtn) stopBtn.disabled = false;
        } else {
            if (readBtn) readBtn.disabled = false;
            if (pauseBtn) pauseBtn.disabled = true;
            if (stopBtn) stopBtn.disabled = true;
        }
    }

    // ========================================
    // CAMERA HELPERS
    // ========================================
    async startCamera(type) {
        const video = document.getElementById(type + '-video');
        const placeholder = document.getElementById(type + '-ph');

        if (!video) {
            console.error('❌ Video element not found:', type + '-video');
            Utils.toast('Camera element not found', 'error');
            return;
        }

        try {
            console.log('📷 Requesting camera for:', type);

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            });

            video.srcObject = stream;
            await video.play();

            // Hide placeholder
            if (placeholder) placeholder.classList.add('hidden');

            // Update buttons
            const startBtn = document.getElementById('btn-' + type + '-start');
            const stopBtn = document.getElementById('btn-' + type + '-stop');
            const captureBtn = document.getElementById('btn-' + type + '-capture');

            if (startBtn) startBtn.disabled = true;
            if (stopBtn) stopBtn.disabled = false;
            if (captureBtn) captureBtn.disabled = false;

            Utils.speak('Camera started');
            Utils.toast('Camera started', 'success');
            console.log('✅ Camera started for:', type);

        } catch (err) {
            console.error('❌ Camera error:', err);

            if (err.name === 'NotAllowedError') {
                Utils.toast('Camera access denied. Please allow camera in browser settings.', 'error');
                Utils.speak('Camera access was denied');
            } else if (err.name === 'NotFoundError') {
                Utils.toast('No camera found on this device', 'error');
                Utils.speak('No camera found');
            } else if (err.name === 'NotReadableError') {
                Utils.toast('Camera is being used by another app', 'error');
            } else {
                Utils.toast('Camera error: ' + err.message, 'error');
            }
        }
    }

    stopCamera(type) {
        const video = document.getElementById(type + '-video');
        const placeholder = document.getElementById(type + '-ph');

        if (video && video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
            video.srcObject = null;
        }

        if (placeholder) placeholder.classList.remove('hidden');

        const startBtn = document.getElementById('btn-' + type + '-start');
        const stopBtn = document.getElementById('btn-' + type + '-stop');
        const captureBtn = document.getElementById('btn-' + type + '-capture');

        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
        if (captureBtn) captureBtn.disabled = true;

        Utils.toast('Camera stopped', 'info');
        console.log('📷 Camera stopped for:', type);
    }

    // ========================================
    // SCENE DESCRIBER
    // ========================================
    captureScene() {
        const video = document.getElementById('scene-video');
        const canvas = document.getElementById('scene-canvas');

        if (!video || !video.srcObject) {
            Utils.toast('Start the camera first', 'error');
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const description = this.analyzeScene(imageData);

        const descEl = document.getElementById('scene-desc');
        if (descEl) {
            descEl.innerHTML = '<p>' + description + '</p>';
        }

        Utils.speak(description);
        Utils.toast('Scene captured and described', 'success');
        console.log('📷 Scene described:', description);
    }

    analyzeScene(imageData) {
        const data = imageData.data;
        const totalPixels = data.length / 4;
        let rTotal = 0, gTotal = 0, bTotal = 0;
        let brightPixels = 0, darkPixels = 0;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i + 1], b = data[i + 2];
            rTotal += r;
            gTotal += g;
            bTotal += b;
            const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
            if (luminance > 180) brightPixels++;
            if (luminance < 60) darkPixels++;
        }

        const avgR = Math.round(rTotal / totalPixels);
        const avgG = Math.round(gTotal / totalPixels);
        const avgB = Math.round(bTotal / totalPixels);

        const color = Utils.colorName(avgR, avgG, avgB);
        const brightness = Utils.brightness(avgR, avgG, avgB);
        const brightPct = Math.round(brightPixels / totalPixels * 100);
        const darkPct = Math.round(darkPixels / totalPixels * 100);

        let desc = 'The scene appears ' + brightness.toLowerCase() + '. ';
        desc += 'The dominant color is ' + color + '. ';
        desc += 'About ' + brightPct + ' percent is bright and ' + darkPct + ' percent is dark. ';

        if (brightPct > 70) {
            desc += 'This looks like a well-lit area, possibly outdoors or near windows. ';
        } else if (darkPct > 60) {
            desc += 'This appears to be a dim or dark area. ';
        }

        return desc;
    }

    // ========================================
    // COLOR DETECTOR
    // ========================================
    async startColorDetector() {
        const video = document.getElementById('color-video');
        const canvas = document.getElementById('color-canvas');
        const placeholder = document.getElementById('color-ph');

        if (!video || !canvas) {
            Utils.toast('Color detector elements not found', 'error');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 320 },
                    height: { ideal: 240 }
                }
            });

            video.srcObject = stream;
            await video.play();

            canvas.width = video.videoWidth || 320;
            canvas.height = video.videoHeight || 240;

            if (placeholder) placeholder.classList.add('hidden');

            document.getElementById('btn-color-start').disabled = true;
            document.getElementById('btn-color-stop').disabled = false;

            this.runColorLoop(video, canvas);

            Utils.speak('Color detector started. Point camera at objects.');
            Utils.toast('Color detector ON', 'success');
            console.log('🎨 Color detector started');

        } catch (err) {
            console.error('🎨 Color camera error:', err);
            Utils.toast('Cannot access camera', 'error');
        }
    }

    runColorLoop(video, canvas) {
        const ctx = canvas.getContext('2d');

        const loop = () => {
            if (!video.srcObject) return;

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Sample center pixel
            const centerX = Math.floor(canvas.width / 2);
            const centerY = Math.floor(canvas.height / 2);
            const pixel = ctx.getImageData(centerX, centerY, 1, 1).data;
            const r = pixel[0], g = pixel[1], b = pixel[2];

            // Get color info
            const colorName = Utils.colorName(r, g, b);
            const hexValue = Utils.hex(r, g, b);
            const brightnessValue = Utils.brightness(r, g, b);

            // Update UI
            const swatch = document.getElementById('color-swatch');
            if (swatch) swatch.style.background = hexValue;

            const nameEl = document.getElementById('color-name-display');
            if (nameEl) nameEl.textContent = colorName;

            const rgbEl = document.getElementById('color-rgb-val');
            if (rgbEl) rgbEl.textContent = r + ', ' + g + ', ' + b;

            const hexEl = document.getElementById('color-hex-val');
            if (hexEl) hexEl.textContent = hexValue;

            const brightEl = document.getElementById('color-bright-val');
            if (brightEl) brightEl.textContent = brightnessValue;

            this.colorAF = requestAnimationFrame(loop);
        };

        loop();
    }

    stopColorDetector() {
        const video = document.getElementById('color-video');
        const placeholder = document.getElementById('color-ph');

        if (video && video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
            video.srcObject = null;
        }

        if (this.colorAF) {
            cancelAnimationFrame(this.colorAF);
            this.colorAF = null;
        }

        if (placeholder) placeholder.classList.remove('hidden');

        const startBtn = document.getElementById('btn-color-start');
        const stopBtn = document.getElementById('btn-color-stop');
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;

        Utils.toast('Color detector stopped', 'info');
        console.log('🎨 Color detector stopped');
    }

    // ========================================
    // LOAD VOICES
    // ========================================
    loadVoices() {
        const populateVoices = () => {
            const voices = speechSynthesis.getVoices();
            if (voices.length === 0) return;

            const selectIds = ['reader-voice'];
            selectIds.forEach(id => {
                const select = document.getElementById(id);
                if (!select) return;

                select.innerHTML = '';
                voices.forEach((voice, index) => {
                    const option = document.createElement('option');
                    option.value = index;
                    option.textContent = voice.name + ' (' + voice.lang + ')';
                    select.appendChild(option);
                });
            });

            console.log('🔊 Voices loaded:', voices.length);
        };

        populateVoices();

        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = populateVoices;
        }

        // Retry after delay (some browsers load voices async)
        setTimeout(populateVoices, 500);
        setTimeout(populateVoices, 1500);
    }
}

window.BlindnessModule = BlindnessModule;

