export class AudioSystem {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.alarmSource = null;
        this.gainNode = null;
        this.isInitialized = false;
    }

    async init() {
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
        this.isInitialized = true;
        console.log("Audio Context Initialized: ", this.ctx.state);
    }

    playAlert(level) {
        if (this.alarmSource) return; // Already playing

        this.gainNode = this.ctx.createGain();
        this.gainNode.connect(this.ctx.destination);

        const osc = this.ctx.createOscillator();
        osc.connect(this.gainNode);

        const now = this.ctx.currentTime;

        if (level === 'HIGH') {
            // Siren / Alarm sound
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.linearRampToValueAtTime(1200, now + 0.3);
            osc.frequency.linearRampToValueAtTime(600, now + 0.6);

            // Loop the ramp for siren effect
            // Web Audio API doesn't easily loop ramps without scheduling ahead.
            // Simplified: Fast pulsing high pitch
            // LFO for modulation
            const lfo = this.ctx.createOscillator();
            lfo.type = 'triangle';
            lfo.frequency.value = 4; // 4 Hz wub-wub
            const lfoGain = this.ctx.createGain();
            lfoGain.gain.value = 500; // Depth of modulation
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start();
            this.lfo = lfo; // Keep ref to stop

            this.gainNode.gain.setValueAtTime(0.5, now); // Volume 0.5

        } else if (level === 'MODERATE') {
            // Warning Beep
            osc.type = 'square';
            osc.frequency.setValueAtTime(300, now);

            // Pulse volume
            this.gainNode.gain.setValueAtTime(0.1, now);
            // We'll handle pulsing in the main loop or just a flat tone. 
            // Let's do a flat annoying tone for simplicity and reliability.
        }

        osc.start();
        this.alarmSource = osc;
    }

    stopAlert() {
        if (this.alarmSource) {
            try {
                this.alarmSource.stop();
                if (this.lfo) this.lfo.stop();
            } catch (e) {
                console.error("Error stopping audio:", e);
            }
            this.alarmSource.disconnect();
            this.alarmSource = null;
            this.lfo = null;
        }
        if (this.gainNode) {
            this.gainNode.disconnect();
            this.gainNode = null;
        }
    }
}
