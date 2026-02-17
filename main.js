import { AudioSystem } from './audio.js';
import { UIManager } from './ui.js';
import { LANDMARKS, THRESHOLDS, calculateEAR, calculateMAR } from './detection.js';

const ui = new UIManager();
const audio = new AudioSystem();

let faceMesh;
let camera;
let isRunning = false;

// State
let state = {
    blinkCount: 0,
    blinkStartTime: 0,
    yawnCount: 0,
    yawnStartTime: 0,
    lastBlinkRate: 0,
    lastYawnRate: 0,

    // Logic State
    eyesClosedSince: null,
    isEyesClosed: false,
    yawnTimestamps: [],
    isYawning: false,
    alertLevel: 'NORMAL'
};

async function init() {
    ui.showSpinner(true);

    // Initialize MediaPipe
    faceMesh = new FaceMesh({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        }
    });

    faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    faceMesh.onResults(onResults);

    camera = new Camera(ui.els.video, {
        onFrame: async () => {
            if (isRunning) {
                await faceMesh.send({ image: ui.els.video });
            }
        },
        width: 640,
        height: 480
    });

    ui.showSpinner(false);
    ui.els.startBtn.disabled = false;
    console.log("System Ready");
}

function onResults(results) {
    if (!isRunning) return;

    // Draw
    const ctx = ui.els.canvasCtx;
    const width = ui.els.canvas.width;
    const height = ui.els.canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(results.image, 0, 0, width, height);

    if (results.multiFaceLandmarks) {
        for (const landmarks of results.multiFaceLandmarks) {
            drawConnectors(ctx, landmarks, FACEMESH_TESSELATION, { color: '#C0C0C070', lineWidth: 1 });
            processLandmarks(landmarks);
        }
    }
    ctx.restore();
}

function processLandmarks(landmarks) {
    const leftEAR = calculateEAR(landmarks, LANDMARKS.LEFT_EYE);
    const rightEAR = calculateEAR(landmarks, LANDMARKS.RIGHT_EYE);
    const ear = (leftEAR + rightEAR) / 2;

    const mar = calculateMAR(landmarks, LANDMARKS.MOUTH);

    const now = Date.now();

    // 1. Update Metrics UI
    ui.updateLiveMetrics(ear, mar);

    // 2. Eye Logic
    if (ear < THRESHOLDS.EAR_CLOSED) {
        if (!state.isEyesClosed) {
            state.isEyesClosed = true;
            state.eyesClosedSince = now;
        } else {
            const closedDuration = now - state.eyesClosedSince;
            if (closedDuration > THRESHOLDS.CLOSE_TIME_ALARM) { // 5s
                setAlert('HIGH', 'SLEEPING! WAKE UP!');
            }
        }
        ui.setEyeStatus(true);
    } else {
        if (state.isEyesClosed) {
            state.isEyesClosed = false;
            // Count Blink
            const duration = now - state.eyesClosedSince;
            if (duration > 50 && duration < 1000) state.blinkCount++;

            // Reset High Alert if eyes open
            if (state.alertLevel === 'HIGH') {
                setAlert('NORMAL', 'NORMAL');
            }
        }
        ui.setEyeStatus(false);
    }

    // 3. Yawn Logic
    if (mar > THRESHOLDS.MAR_YAWN) {
        if (!state.isYawning) {
            state.isYawning = true;
            state.yawnTimestamps.push(now);
            state.yawnCount++;
        }
    } else {
        state.isYawning = false;
    }

    // Filter old yawns
    state.yawnTimestamps = state.yawnTimestamps.filter(t => now - t < THRESHOLDS.YAWN_WINDOW);

    // Check Yawn Alert
    if (state.yawnTimestamps.length >= THRESHOLDS.YAWN_COUNT_ALARM) {
        // Only trigger moderate if not already High
        if (state.alertLevel !== 'HIGH') {
            setAlert('MODERATE', 'DROWSY (Frequent Yawns)');
        }
    } else {
        // Auto reset moderate if yawn count drops
        if (state.alertLevel === 'MODERATE') {
            setAlert('NORMAL', 'NORMAL');
        }
    }

    // 4. Update Rates
    const minutes = (now - state.blinkStartTime) / 60000;
    if (minutes > 0.05) {
        state.lastBlinkRate = Math.round(state.blinkCount / minutes);
        state.lastYawnRate = Math.round(state.yawnCount / minutes);
    }
    ui.updateStats(state);
}

function setAlert(level, statusText) {
    if (state.alertLevel === level) return;
    state.alertLevel = level;

    ui.setAlertStatus(statusText, level);

    if (level === 'NORMAL') {
        audio.stopAlert();
    } else {
        audio.playAlert(level);
    }
}

// Controls
ui.els.startBtn.addEventListener('click', async () => {
    // Audio Context must be resumed here
    await audio.init();

    isRunning = true;
    state = {
        blinkCount: 0,
        blinkStartTime: Date.now(),
        yawnCount: 0,
        yawnStartTime: Date.now(),
        lastBlinkRate: 0,
        lastYawnRate: 0,
        eyesClosedSince: null,
        isEyesClosed: false,
        yawnTimestamps: [],
        isYawning: false,
        alertLevel: 'NORMAL'
    };

    ui.toggleControls(true);
    ui.setAlertStatus("NORMAL", "NORMAL");
    await camera.start();
});

ui.els.stopBtn.addEventListener('click', () => {
    isRunning = false;
    camera.stop();
    audio.stopAlert();
    ui.toggleControls(false);
    ui.clearCanvas();
    ui.setAlertStatus("NORMAL", "NORMAL"); // Reset UI status
});

// Start
init();
