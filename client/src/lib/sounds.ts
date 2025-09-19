// Sound effects for the Minesweeper game using Web Audio API

class SoundManager {
  private audioContext: AudioContext | null = null;
  private isEnabled: boolean = true;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
      this.isEnabled = false;
    }
  }

  private async ensureAudioContext() {
    if (!this.audioContext) return false;
    
    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
        return false;
      }
    }
    return true;
  }

  private createBeep(frequency: number, duration: number, volume: number = 0.3): void {
    if (!this.isEnabled || !this.audioContext) return;

    this.ensureAudioContext().then((ready) => {
      if (!ready || !this.audioContext) return;

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    });
  }

  // Individual sound effects
  public playClick(): void {
    this.createBeep(800, 0.1, 0.2);
  }

  public playFlag(): void {
    this.createBeep(1200, 0.15, 0.25);
  }

  public playReveal(): void {
    this.createBeep(600, 0.12, 0.2);
  }

  public playExplosion(): void {
    if (!this.isEnabled || !this.audioContext) return;

    this.ensureAudioContext().then((ready) => {
      if (!ready || !this.audioContext) return;

      // Create explosion sound with noise
      const bufferSize = this.audioContext.sampleRate * 0.5; // 0.5 seconds
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const output = buffer.getChannelData(0);

      // Generate noise for explosion
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.audioContext.createBufferSource();
      const bandpass = this.audioContext.createBiquadFilter();
      const gainNode = this.audioContext.createGain();

      whiteNoise.buffer = buffer;
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(200, this.audioContext.currentTime);

      whiteNoise.connect(bandpass);
      bandpass.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);

      whiteNoise.start(this.audioContext.currentTime);
      whiteNoise.stop(this.audioContext.currentTime + 0.5);
    });
  }

  public playVictory(): void {
    if (!this.isEnabled || !this.audioContext) return;

    this.ensureAudioContext().then((ready) => {
      if (!ready || !this.audioContext) return;

      // Victory melody - simple ascending notes
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const noteDuration = 0.3;

      notes.forEach((frequency, index) => {
        const startTime = this.audioContext!.currentTime + (index * noteDuration * 0.8);
        
        const oscillator = this.audioContext!.createOscillator();
        const gainNode = this.audioContext!.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext!.destination);

        oscillator.frequency.setValueAtTime(frequency, startTime);
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration);

        oscillator.start(startTime);
        oscillator.stop(startTime + noteDuration);
      });
    });
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  public isAudioEnabled(): boolean {
    return this.isEnabled && this.audioContext !== null;
  }
}

// Create a singleton instance
export const soundManager = new SoundManager();

// Convenience functions
export const playClick = () => soundManager.playClick();
export const playFlag = () => soundManager.playFlag();
export const playReveal = () => soundManager.playReveal();
export const playExplosion = () => soundManager.playExplosion();
export const playVictory = () => soundManager.playVictory();
export const setSoundEnabled = (enabled: boolean) => soundManager.setEnabled(enabled);
export const isSoundEnabled = () => soundManager.isAudioEnabled();