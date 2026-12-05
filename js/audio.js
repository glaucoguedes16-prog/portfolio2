/* =========================================================
   GLAUCO GUEDES — Procedural Web Audio Synthesizer
   Muted / Disabled by default per user specification
   ========================================================= */

window.GGAudio = (() => {
  let ctx = null;
  let enabled = false;

  function getContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    if (enabled) {
      getContext();
    }
  }

  function isEnabled() {
    return enabled;
  }

  function playTone(freq, endFreq, duration, type = 'sine', gainVal = 0.08) {
    const audio = getContext();
    if (!audio) return;
    try {
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {}
  }

  function playNoise(duration = 0.14, gainVal = 0.1) {
    const audio = getContext();
    if (!audio) return;
    try {
      const bufferSize = Math.floor(audio.sampleRate * duration);
      const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = audio.createBufferSource();
      noise.buffer = buffer;
      const gain = audio.createGain();
      const now = audio.currentTime;
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      noise.connect(gain);
      gain.connect(audio.destination);
      noise.start(now);
    } catch (_) {}
  }

  return {
    setEnabled,
    isEnabled,
    uiClick: () => playTone(680, 920, 0.055, 'triangle', 0.045),
    uiNotify: () => {
      playTone(520, 780, 0.09, 'sine', 0.06);
      setTimeout(() => playTone(780, 1040, 0.12, 'sine', 0.06), 80);
    },
    laser: () => playTone(980, 190, 0.14, 'sawtooth', 0.09),
    shotgun: () => {
      playNoise(0.22, 0.14);
      playTone(180, 55, 0.2, 'square', 0.09);
    },
    sniper: () => {
      playTone(1450, 110, 0.24, 'sawtooth', 0.11);
      playNoise(0.12, 0.08);
    },
    reload: () => {
      playTone(320, 440, 0.07, 'square', 0.05);
      setTimeout(() => playTone(440, 620, 0.08, 'square', 0.05), 110);
    },
    hit: () => playTone(420, 160, 0.08, 'triangle', 0.08),
    explosion: () => {
      playNoise(0.32, 0.15);
      playTone(130, 36, 0.32, 'sawtooth', 0.1);
    },
    pickup: () => {
      playTone(580, 880, 0.09, 'sine', 0.08);
      setTimeout(() => playTone(880, 1280, 0.12, 'sine', 0.08), 80);
    },
    victory: () => {
      [523, 659, 784, 1046].forEach((f, idx) => {
        setTimeout(() => playTone(f, f * 1.02, 0.16, 'triangle', 0.08), idx * 100);
      });
    },
    defeat: () => {
      [340, 290, 230, 170].forEach((f, idx) => {
        setTimeout(() => playTone(f, f * 0.9, 0.18, 'sawtooth', 0.08), idx * 120);
      });
    }
  };
})();
