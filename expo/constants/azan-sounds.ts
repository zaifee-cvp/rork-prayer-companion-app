export interface AzanSound {
  id: string;
  name: string;
  /** Attribution shown in Settings → Azan Sound and in About → Audio credits. */
  reciter: string;
  duration: string;
  /** Bundled asset (require) — iOS cannot decode .ogg, and prayer time is no moment for a network fetch. */
  source: number;
}

export const AZAN_SOUNDS: AzanSound[] = [
  {
    id: 'classic',
    name: 'Classic Adhan',
    reciter: 'Adam-synagda · CC0 1.0 · via Wikimedia Commons',
    duration: '2:34',
    source: require('../assets/sounds/azan_classic.mp3'),
  },
  {
    id: 'traditional',
    name: 'Traditional Adhan',
    reciter: 'Andrewler · CC BY-SA 4.0 · via Wikimedia Commons (trimmed for the notification sound)',
    duration: '3:03',
    source: require('../assets/sounds/azan_traditional.mp3'),
  },
];

export const DEFAULT_AZAN_SOUND_ID = 'classic';

export function getAzanSound(id: string): AzanSound {
  return AZAN_SOUNDS.find((s) => s.id === id) || AZAN_SOUNDS[0];
}
