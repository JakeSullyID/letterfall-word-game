// LETTERFALL — synthesized sound.
//
// No audio files: every sound is a short WebAudio oscillator phrase,
// built when it is played. Sound starts only after the player's first
// key or click (browsers block audio before a gesture), and M mutes it.

/** The little synth that owns the audio context and the mute flag. */
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  /** Create the context on the first gesture that allows it. */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
    } catch {
      this.context = null;
    }
  }

  /** One short tone: a frequency that slides, with a quick fade. */
  tone(startHz, endHz, seconds, type, volume) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endHz), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  /** A correct catch: a bright pop that rises. */
  pop() {
    this.tone(520, 880, 0.09, 'sine', 0.22);
  }

  /** A misfire: a low buzz that falls. */
  buzz() {
    this.tone(180, 90, 0.22, 'sawtooth', 0.16);
  }

  /** A lost letter tapping the floor: a soft thud. */
  thud() {
    this.tone(140, 70, 0.1, 'triangle', 0.12);
  }

  /** A finished word: a little rising arpeggio. */
  fanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((hz, i) => {
      setTimeout(() => this.tone(hz, hz, 0.16, 'sine', 0.2), i * 90);
    });
  }

  /** The game is won: a longer rising phrase. */
  victory() {
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((hz, i) => {
      setTimeout(() => this.tone(hz, hz, 0.22, 'sine', 0.2), i * 110);
    });
  }

  /** The game is lost: a falling phrase. */
  defeat() {
    const notes = [392, 330, 262, 196];
    notes.forEach((hz, i) => {
      setTimeout(() => this.tone(hz, hz * 0.8, 0.22, 'triangle', 0.18), i * 120);
    });
  }
}
