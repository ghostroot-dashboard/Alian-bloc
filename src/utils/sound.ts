// Web Audio API Sound and Music Synthesizer for SHADOW HUNTERS

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private musicInterval: any = null;
  private isMusicPlaying: boolean = false;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isMuted;
  }

  public getMuted() {
    return this.isMuted;
  }

  // Play a simple synthesized click
  public playClick() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
      console.warn('Audio click error:', e);
    }
  }

  // Play hit effect
  public playHit(critical = false) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = critical ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(critical ? 300 : 150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + (critical ? 0.3 : 0.15));
      
      gain.gain.setValueAtTime(critical ? 0.3 : 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (critical ? 0.3 : 0.15));
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + (critical ? 0.3 : 0.15));
      
      // If critical, play an extra high impact chime
      if (critical) {
        const chime = ctx.createOscillator();
        const chimeGain = ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(1200, ctx.currentTime);
        chime.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.2);
        chimeGain.gain.setValueAtTime(0.1, ctx.currentTime);
        chimeGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        chime.connect(chimeGain);
        chimeGain.connect(ctx.destination);
        chime.start();
        chime.stop(ctx.currentTime + 0.2);
      }
    } catch (e) {
      console.warn('Audio hit error:', e);
    }
  }

  // Play heal effect
  public playHeal() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      // Play a lovely upward arpeggio
      const notes = [300, 450, 600, 900];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.08);
        
        gain.gain.setValueAtTime(0.1, now + index * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.08 + 0.25);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.25);
      });
    } catch (e) {
      console.warn('Audio heal error:', e);
    }
  }

  // Play Ultimate Skill activated effect
  public playUltimate() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      // Low sub rumble
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(60, now);
      osc1.frequency.exponentialRampToValueAtTime(180, now + 0.8);
      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.8);

      // High futuristic laser beam sweep
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(2000, now);
      osc2.frequency.exponentialRampToValueAtTime(200, now + 0.6);
      gain2.gain.setValueAtTime(0.15, now);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
      
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + 0.6);
    } catch (e) {
      console.warn('Audio ultimate error:', e);
    }
  }

  // Gacha Summon effect
  public playSummon() {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      // Epic build-up sweep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 1.2);
      
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 1.3);

      // Sparkle explosion chime at the end
      setTimeout(() => {
        if (this.isMuted) return;
        this.playHeal();
      }, 1000);
    } catch (e) {
      console.warn('Audio summon error:', e);
    }
  }

  // Play Voice line synthesized chime
  public playVoice(voiceLine: string) {
    if (this.isMuted) return;
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      // Create a cute chatter synth sound, using 3 short frequency chirps
      // based on the length or hash of the voiceLine string
      const textHash = voiceLine.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const baseFreq = 200 + (textHash % 300); // deterministically styled frequency
      
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(baseFreq + (i * 80), now + i * 0.12);
        osc.frequency.exponentialRampToValueAtTime((baseFreq / 2) + (i * 40), now + i * 0.12 + 0.1);
        
        gain.gain.setValueAtTime(0.08, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.1);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.1);
      }
    } catch (e) {
      console.warn('Audio voice error:', e);
    }
  }

  // Custom synth music player (epic dark dungeon synth)
  public startMusic() {
    if (this.isMuted || this.isMusicPlaying) return;
    try {
      const ctx = this.initCtx();
      this.isMusicPlaying = true;
      let step = 0;
      
      // Minimal epic atmospheric progression:
      // Am -> F -> C -> G
      // Chord roots: A(110Hz), F(87Hz), C(130Hz), G(98Hz)
      const roots = [110, 87, 130, 98];
      const melody = [
        [220, 261, 329, 392], // A minor pentatonic / Am7
        [174, 220, 261, 349], // F major
        [261, 329, 392, 523], // C major
        [196, 246, 293, 392]  // G major
      ];

      this.musicInterval = setInterval(() => {
        try {
          if (this.isMuted || !this.isMusicPlaying) return;
          const currentCtx = this.initCtx();
          
          const chordIndex = Math.floor(step / 4) % 4;
          const noteIndex = step % 4;
          const rootFreq = roots[chordIndex];
          const melodyFreq = melody[chordIndex][noteIndex];
          
          const now = currentCtx.currentTime;
          
          // Play Root Bass Note (soft sawtooth)
          if (noteIndex === 0) {
            const bass = currentCtx.createOscillator();
            const bassGain = currentCtx.createGain();
            bass.type = 'triangle';
            // Play root base note low (1 octave down)
            bass.frequency.setValueAtTime(rootFreq / 2, now);
            bassGain.gain.setValueAtTime(0.12, now);
            bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
            bass.connect(bassGain);
            bassGain.connect(currentCtx.destination);
            bass.start(now);
            bass.stop(now + 2.6);
          }
          
          // Play Arpeggiated Melody Note (warm sine chime)
          const synth = currentCtx.createOscillator();
          const synthGain = currentCtx.createGain();
          synth.type = 'sine';
          synth.frequency.setValueAtTime(melodyFreq, now);
          // Slight vibrato for a classic mystical retro RPG vibe
          const lfo = currentCtx.createOscillator();
          const lfoGain = currentCtx.createGain();
          lfo.frequency.setValueAtTime(6, now); // 6Hz vibrato
          lfoGain.gain.setValueAtTime(5, now);  // depth of pitch modulation
          lfo.connect(lfoGain);
          lfoGain.connect(synth.frequency);
          
          synthGain.gain.setValueAtTime(0.04, now);
          synthGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
          
          synth.connect(synthGain);
          synthGain.connect(currentCtx.destination);
          
          lfo.start(now);
          synth.start(now);
          lfo.stop(now + 0.8);
          synth.stop(now + 0.8);
          
          step++;
        } catch (e) {
          console.warn('Synth error during play loop:', e);
        }
      }, 600); // 100 BPM
    } catch (e) {
      console.warn('Could not launch synth music player:', e);
    }
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const sound = new SoundManager();
