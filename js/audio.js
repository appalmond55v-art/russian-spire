// Web Audio API Sound Synthesizer & Web Speech API (ru-RU)

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.speechEnabled = true;
    this.ruVoice = null;
    this._initVoices();
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      this.ruVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'ru-ru') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ru')) ||
        null;
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) this.playClick();
    return this.sfxEnabled;
  }

  toggleSpeech() {
    this.speechEnabled = !this.speechEnabled;
    return this.speechEnabled;
  }

  // Strip combining acute accent (U+0301) and other stress marks before TTS
  stripAccents(text) {
    if (!text) return '';
    return String(text).replace(/[\u0301\u0300\u0302]/g, '').trim();
  }

  speakRussian(text) {
    if (!this.speechEnabled || !('speechSynthesis' in window) || !text) return;
    const clean = this.stripAccents(text);
    if (!clean) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'ru-RU';
      utter.rate = 0.94;
      utter.pitch = 1.0;
      if (this.ruVoice) utter.voice = this.ruVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  }

  _tone(freq, duration, type = 'sine', gainVal = 0.14, delay = 0, freqEnd = null) {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(420, 0.06, 'triangle', 0.09, 0, 560);
  }

  playCorrect(combo = 1) {
    const pitchBoost = Math.min(combo * 24, 240);
    this._tone(440 + pitchBoost, 0.11, 'triangle', 0.14, 0);
    this._tone(660 + pitchBoost, 0.16, 'sine', 0.15, 0.07);
  }

  playCrit() {
    this._tone(523.25, 0.12, 'sawtooth', 0.12, 0);
    this._tone(659.25, 0.14, 'triangle', 0.14, 0.06);
    this._tone(1046.5, 0.24, 'sine', 0.16, 0.12);
  }

  playWrong() {
    this._tone(190, 0.18, 'sawtooth', 0.14, 0, 120);
    this._tone(145, 0.24, 'square', 0.1, 0.1, 95);
  }

  playShieldBreak() {
    this._tone(880, 0.08, 'square', 0.11, 0, 320);
    this._tone(1240, 0.18, 'triangle', 0.14, 0.06, 600);
  }

  playHeal() {
    this._tone(392, 0.18, 'sine', 0.12, 0);
    this._tone(493.88, 0.2, 'sine', 0.12, 0.09);
    this._tone(587.33, 0.28, 'sine', 0.14, 0.18);
  }

  playRelic() {
    this._tone(523.25, 0.14, 'triangle', 0.14, 0);
    this._tone(659.25, 0.14, 'triangle', 0.14, 0.08);
    this._tone(783.99, 0.16, 'triangle', 0.15, 0.16);
    this._tone(1046.5, 0.3, 'sine', 0.16, 0.24);
  }

  playVictory() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => this._tone(n, 0.26, 'triangle', 0.15, i * 0.11));
  }

  playDefeat() {
    const notes = [329.63, 293.66, 261.63, 196.0];
    notes.forEach((n, i) => this._tone(n, 0.3, 'sawtooth', 0.1, i * 0.14));
  }
}

export const audio = new AudioEngine();
