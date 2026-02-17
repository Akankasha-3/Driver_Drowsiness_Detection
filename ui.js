export class UIManager {
    constructor() {
        this.els = {
            alertLevel: document.getElementById('alert-level'),
            eyeState: document.getElementById('eye-state'),
            earValue: document.getElementById('ear-value'),
            blinkRate: document.getElementById('blink-rate'),
            yawnCount: document.getElementById('yawn-count'),
            marValue: document.getElementById('mar-value'),
            yawnRate: document.getElementById('yawn-rate'),
            video: document.getElementById('input_video'),
            canvas: document.getElementById('output_canvas'),
            canvasCtx: document.getElementById('output_canvas').getContext('2d'),
            startBtn: document.getElementById('start-btn'),
            stopBtn: document.getElementById('stop-btn'),
            spinner: document.getElementById('loading-spinner')
        };
    }

    updateStats(state) {
        this.els.blinkRate.textContent = state.lastBlinkRate;
        this.els.yawnCount.textContent = state.yawnCount;
        this.els.yawnRate.textContent = state.lastYawnRate;
    }

    updateLiveMetrics(ear, mar) {
        this.els.earValue.textContent = ear.toFixed(2);
        this.els.marValue.textContent = mar.toFixed(2);

        // Visual feedback for yawn
        if (mar > 0.5) this.els.marValue.style.color = 'orange';
        else this.els.marValue.style.color = 'var(--text-primary)';
    }

    setEyeStatus(isClosed) {
        if (isClosed) {
            this.els.eyeState.textContent = "Closed";
            this.els.eyeState.style.color = "red";
        } else {
            this.els.eyeState.textContent = "Open";
            this.els.eyeState.style.color = "var(--text-primary)";
        }
    }

    setAlertStatus(status, level) {
        this.els.alertLevel.textContent = status;

        let cssClass = 'status-normal';
        if (level === 'MODERATE') cssClass = 'status-warning';
        if (level === 'HIGH') cssClass = 'status-danger';

        this.els.alertLevel.className = `status-indicator ${cssClass}`;

        if (level !== 'NORMAL') {
            document.body.classList.add('alert-active');
        } else {
            document.body.classList.remove('alert-active');
        }
    }

    toggleControls(isRunning) {
        this.els.startBtn.disabled = isRunning;
        this.els.stopBtn.disabled = !isRunning;
    }

    showSpinner(show) {
        if (show) this.els.spinner.classList.remove('hidden');
        else this.els.spinner.classList.add('hidden');
    }

    clearCanvas() {
        this.els.canvasCtx.clearRect(0, 0, this.els.canvas.width, this.els.canvas.height);
    }
}
