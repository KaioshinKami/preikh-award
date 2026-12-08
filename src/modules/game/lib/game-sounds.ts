import { renderTine } from '@/modules/layout';
import type { TargetKind } from './game-rules';

// A rising pentatonic scale: each hit in a streak rings one step higher.
const STREAK_NOTES = [84, 86, 88, 91, 93, 96, 98, 100];
const GOLD_ARPEGGIO = [84, 88, 91, 96, 100];
const END_FLOURISH = [72, 76, 79, 84, 88];

// Little sounds for the snowball game, on the site's music box. Nothing is downloaded.
export class GameSounds {
  private context: AudioContext | null = null;
  private output: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private readonly tines = new Map<number, AudioBuffer>();
  isOn = true;

  // From a click or tap: browsers allow sound only after one.
  unlock(): void {
    if (!this.isOn) return;
    void this.ensure().resume();
  }

  count(): void {
    this.tine(81, 0, 0.25);
  }

  go(): void {
    this.tine(84, 0, 0.3);
    this.tine(88, 0, 0.25);
    this.tine(91, 0, 0.25);
  }

  hit(kind: TargetKind, streak: number): void {
    if (kind === 'snowman') {
      this.thud();
      return;
    }
    this.puff();
    if (kind === 'gold') {
      GOLD_ARPEGGIO.forEach((midi, index) => this.tine(midi, index * 0.06, 0.3));
      return;
    }
    const note = STREAK_NOTES[Math.min(Math.max(streak - 1, 0), STREAK_NOTES.length - 1)];
    this.tine(note, 0, 0.3);
  }

  end(): void {
    END_FLOURISH.forEach((midi, index) => this.tine(midi, index * 0.09, 0.3));
  }

  close(): void {
    void this.context?.close();
    this.context = null;
    this.tines.clear();
  }

  private ensure(): AudioContext {
    if (this.context) return this.context;
    const context = new AudioContext();
    const output = context.createGain();
    output.gain.value = 0.9;
    output.connect(context.destination);
    const noise = context.createBuffer(1, Math.round(context.sampleRate * 0.3), context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    this.context = context;
    this.output = output;
    this.noise = noise;
    return context;
  }

  private ready(): AudioContext | null {
    return this.isOn && this.context?.state === 'running' ? this.context : null;
  }

  private tine(midi: number, delay: number, level: number): void {
    const context = this.ready();
    if (!context) return;
    let buffer = this.tines.get(midi);
    if (!buffer) {
      buffer = renderTine(context, midi);
      this.tines.set(midi, buffer);
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = level;
    source.connect(gain).connect(this.output!);
    source.start(context.currentTime + delay);
  }

  // A snowball bursting.
  private puff(): void {
    const context = this.ready();
    if (!context) return;
    const time = context.currentTime;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = this.noise;
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.6;
    envelope.gain.setValueAtTime(0.5, time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
    source.connect(filter).connect(envelope).connect(this.output!);
    source.start(time);
    source.stop(time + 0.16);
  }

  // Hitting the snowman by mistake.
  private thud(): void {
    const context = this.ready();
    if (!context) return;
    const time = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(180, time);
    oscillator.frequency.exponentialRampToValueAtTime(55, time + 0.3);
    envelope.gain.setValueAtTime(0.5, time);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);
    oscillator.connect(envelope).connect(this.output!);
    oscillator.start(time);
    oscillator.stop(time + 0.4);
  }
}
