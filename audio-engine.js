/* ===================================
   AbsolutAI5 — Audio Engine
   Web Audio API Procedural Ambient Tones
   + Howler.js integration ready
   =================================== */

export class AudioEngine {
  constructor() {
    this.audioCtx = null;
    this.currentRoom = -1;
    this.isEnabled = false;
    this.masterGain = null;
    this.roomOscillators = [];
    this.roomGains = [];
    this.isInitialized = false;

    // Room audio signatures (frequencies in Hz for unique ambient drones)
    this.roomSignatures = [
      { // Sales - confident, upward energy
        base: 110, // A2
        harmonic: 165,
        pad: 220,
        detune: 5,
        filterFreq: 800,
        type: 'sawtooth',
      },
      { // Data Extraction - digital, precise
        base: 130.81, // C3
        harmonic: 196,
        pad: 261.63,
        detune: 8,
        filterFreq: 600,
        type: 'square',
      },
      { // Knowledge - warm, organic
        base: 146.83, // D3
        harmonic: 220,
        pad: 293.66,
        detune: 3,
        filterFreq: 1200,
        type: 'sine',
      },
      { // Support - calm, reassuring
        base: 164.81, // E3
        harmonic: 247,
        pad: 329.63,
        detune: 4,
        filterFreq: 900,
        type: 'triangle',
      },
      { // E-commerce - energetic, bright
        base: 174.61, // F3
        harmonic: 261.63,
        pad: 349.23,
        detune: 6,
        filterFreq: 1400,
        type: 'sawtooth',
      },
      { // Multilingual - expansive, worldly
        base: 196, // G3
        harmonic: 293.66,
        pad: 392,
        detune: 7,
        filterFreq: 1000,
        type: 'sine',
      },
    ];

    // Listen for room changes
    window.addEventListener('roomChange', (e) => {
      this.crossfadeToRoom(e.detail.room);
    });
  }

  init() {
    if (this.isInitialized) return;
    
    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.audioCtx.destination);

      // Create oscillator chains for each room
      this.roomSignatures.forEach((sig, index) => {
        const roomNode = this._createRoomAudio(sig);
        this.roomOscillators.push(roomNode);
      });

      this.isInitialized = true;
    } catch (e) {
      console.warn('Audio not supported:', e);
    }
  }

  _createRoomAudio(sig) {
    const ctx = this.audioCtx;

    // Create gain node for this room
    const roomGain = ctx.createGain();
    roomGain.gain.value = 0;
    roomGain.connect(this.masterGain);
    this.roomGains.push(roomGain);

    // Low-pass filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = sig.filterFreq;
    filter.Q.value = 0.5;
    filter.connect(roomGain);

    // Base oscillator
    const osc1 = ctx.createOscillator();
    osc1.type = sig.type;
    osc1.frequency.value = sig.base;
    osc1.detune.value = sig.detune;

    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.12;
    osc1.connect(osc1Gain);
    osc1Gain.connect(filter);
    osc1.start();

    // Harmonic oscillator
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = sig.harmonic;

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.06;
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    osc2.start();

    // Pad (very quiet high frequency)
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = sig.pad;
    osc3.detune.value = -sig.detune;

    const osc3Gain = ctx.createGain();
    osc3Gain.gain.value = 0.03;
    osc3.connect(osc3Gain);
    osc3Gain.connect(filter);
    osc3.start();

    // LFO for subtle movement
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.2;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 3;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.detune);
    lfo.start();

    return { osc1, osc2, osc3, lfo, roomGain, filter };
  }

  crossfadeToRoom(roomIndex) {
    if (!this.isInitialized || !this.isEnabled) return;
    if (roomIndex === this.currentRoom) return;

    const fadeTime = this.audioCtx.currentTime;
    const duration = 1.5;

    // Fade out all rooms
    this.roomGains.forEach((gain, i) => {
      gain.gain.cancelScheduledValues(fadeTime);
      gain.gain.setValueAtTime(gain.gain.value, fadeTime);
      gain.gain.linearRampToValueAtTime(0, fadeTime + duration * 0.5);
    });

    // Fade in target room
    if (roomIndex >= 0 && roomIndex < this.roomGains.length) {
      const targetGain = this.roomGains[roomIndex];
      targetGain.gain.cancelScheduledValues(fadeTime);
      targetGain.gain.setValueAtTime(0, fadeTime + duration * 0.3);
      targetGain.gain.linearRampToValueAtTime(0.8, fadeTime + duration);
    }

    this.currentRoom = roomIndex;
  }

  toggle() {
    if (!this.isInitialized) {
      this.init();
    }

    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.isEnabled = !this.isEnabled;

    if (this.masterGain) {
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(
        this.isEnabled ? 0.4 : 0,
        now + 0.5
      );
    }

    // If enabling and we know the current room, start it
    if (this.isEnabled && this.currentRoom >= 0) {
      this.crossfadeToRoom(this.currentRoom);
    }

    return this.isEnabled;
  }

  destroy() {
    if (this.audioCtx) {
      this.audioCtx.close();
    }
  }
}
