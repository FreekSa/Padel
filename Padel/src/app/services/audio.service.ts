import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private audioContext: AudioContext | null = null;
  private isSupported: boolean = typeof (window as any).AudioContext !== 'undefined';

  constructor() {
    if (this.isSupported) {
      this.audioContext = new (window as any).AudioContext();
    }
  }

  playPointSound(): void {
    if (!this.isSupported || !this.audioContext) return;
    this.playTone(800, 0.1, 0.1);
  }

  playGameSound(): void {
    if (!this.isSupported || !this.audioContext) return;
    this.playTone(1200, 0.15, 0.2);
  }

  playSetSound(): void {
    if (!this.isSupported || !this.audioContext) return;
    this.playTone(1500, 0.15, 0.3);
  }

  private playTone(frequency: number, duration: number, volume: number): void {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }
}
