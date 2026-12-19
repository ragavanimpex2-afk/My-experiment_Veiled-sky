class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public volume = 0.6;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainAmount = 0.14,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainAmount * this.volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone(520, 0.07, 'triangle', 0.09, 340);
  }

  add() {
    this.playTone(440, 0.08, 'sine', 0.1, 620);
  }

  remove() {
    this.playTone(340, 0.09, 'triangle', 0.09, 210);
  }

  reveal() {
    this.playTone(392, 0.14, 'triangle', 0.12);
    this.playTone(587.33, 0.22, 'sine', 0.12, undefined, 0.08);
  }

  imposterReveal() {
    this.playTone(220, 0.24, 'sawtooth', 0.08, 165);
    this.playTone(155.56, 0.34, 'triangle', 0.12, 130, 0.1);
  }

  voteLock() {
    this.playTone(620, 0.09, 'sine', 0.11);
    this.playTone(830, 0.12, 'sine', 0.08, undefined, 0.06);
  }

  eliminate() {
    this.playTone(180, 0.26, 'triangle', 0.18, 72);
    this.playTone(120, 0.34, 'sawtooth', 0.06, 55, 0.06);
  }

  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.12, undefined, i * 0.09);
    });
  }

  pickup() {
    this.playTone(740, 0.1, 'sine', 0.11);
    this.playTone(1108.73, 0.18, 'sine', 0.12, undefined, 0.06);
  }

  enterVehicle() {
    this.playTone(190, 0.16, 'sawtooth', 0.06, 320);
    this.playTone(360, 0.14, 'triangle', 0.08, 280, 0.09);
  }

  horn(vehicleType: 'auto' | 'scooter' | 'motorcycle' | 'sedan' | 'police' | 'heli' | 'bus' | 'plane' | 'ship') {
    if (vehicleType === 'auto') {
      this.playTone(760, 0.11, 'square', 0.06);
      this.playTone(760, 0.13, 'square', 0.06, undefined, 0.16);
    } else if (vehicleType === 'scooter') {
      this.playTone(940, 0.12, 'triangle', 0.09, 900);
    } else if (vehicleType === 'motorcycle') {
      this.playTone(210, 0.18, 'sawtooth', 0.08, 420);
      this.playTone(620, 0.12, 'square', 0.05, undefined, 0.05);
    } else if (vehicleType === 'police') {
      this.playTone(660, 0.2, 'sawtooth', 0.055, 880);
      this.playTone(880, 0.2, 'sawtooth', 0.055, 620, 0.2);
    } else if (vehicleType === 'heli' || vehicleType === 'plane') {
      this.playTone(130, 0.26, 'sawtooth', 0.08, 220);
    } else if (vehicleType === 'ship') {
      this.playTone(92, 0.65, 'sawtooth', 0.09, 86);
      this.playTone(138, 0.65, 'triangle', 0.07, 130);
    } else if (vehicleType === 'bus') {
      this.playTone(196, 0.34, 'sawtooth', 0.075);
      this.playTone(247, 0.34, 'sawtooth', 0.06);
    } else {
      this.playTone(392, 0.28, 'sawtooth', 0.055);
      this.playTone(494, 0.28, 'sawtooth', 0.045);
    }
  }

  sirenBlip() {
    this.playTone(720, 0.18, 'triangle', 0.032, 980);
  }

  missionComplete() {
    this.playTone(523.25, 0.16, 'triangle', 0.12);
    this.playTone(659.25, 0.16, 'triangle', 0.12, undefined, 0.09);
    this.playTone(783.99, 0.28, 'sine', 0.13, undefined, 0.18);
  }

  clueFound() {
    this.playTone(587.33, 0.12, 'sine', 0.11);
    this.playTone(880, 0.2, 'triangle', 0.12, undefined, 0.07);
    this.playTone(1174.66, 0.26, 'sine', 0.1, undefined, 0.14);
  }

  phonePing() {
    this.playTone(1046.5, 0.08, 'sine', 0.09);
    this.playTone(1318.5, 0.12, 'sine', 0.08, undefined, 0.07);
  }

  repairDone() {
    this.playTone(392, 0.1, 'triangle', 0.1);
    this.playTone(523.25, 0.12, 'triangle', 0.1, undefined, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.11, undefined, 0.16);
  }

  crashImpact() {
    this.playTone(110, 0.18, 'sawtooth', 0.1, 48);
    this.playTone(72, 0.22, 'triangle', 0.11, 36, 0.03);
  }

  stuntLaunch() {
    this.playTone(220, 0.28, 'sawtooth', 0.06, 640);
    this.playTone(440, 0.24, 'triangle', 0.08, 880, 0.06);
  }

  skyRing() {
    this.playTone(659.25, 0.14, 'sine', 0.12);
    this.playTone(987.77, 0.2, 'triangle', 0.13, undefined, 0.07);
    this.playTone(1318.5, 0.26, 'sine', 0.11, undefined, 0.14);
  }

  turboBoost() {
    this.playTone(160, 0.22, 'sawtooth', 0.055, 420);
  }

  grandFinale() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, idx) => {
      this.playTone(f, 0.42, 'triangle', 0.11, undefined, idx * 0.08);
    });
  }

  gunshot() {
    this.playTone(260, 0.08, 'sawtooth', 0.16, 62);
    this.playTone(980, 0.045, 'square', 0.07, 180);
  }

  reload() {
    this.playTone(540, 0.06, 'triangle', 0.09, 420);
    this.playTone(740, 0.07, 'triangle', 0.09, 860, 0.12);
  }

  punch() {
    this.playTone(145, 0.09, 'triangle', 0.17, 52);
  }

  splash() {
    this.playTone(320, 0.14, 'sine', 0.08, 120);
    this.playTone(610, 0.1, 'triangle', 0.05, 220, 0.03);
  }

  thunder() {
    this.playTone(88, 0.55, 'sawtooth', 0.11, 42);
    this.playTone(58, 0.72, 'triangle', 0.12, 32, 0.14);
  }

  cash() {
    this.playTone(987.77, 0.08, 'sine', 0.11);
    this.playTone(1318.5, 0.18, 'triangle', 0.12, undefined, 0.06);
  }

  targetPing() {
    this.playTone(880, 0.09, 'triangle', 0.12);
    this.playTone(1480, 0.16, 'sine', 0.12, undefined, 0.05);
  }

  cheatOk() {
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      this.playTone(f, 0.12, 'triangle', 0.1, undefined, i * 0.06);
    });
  }
}

export const sound = new SoundEngine();
