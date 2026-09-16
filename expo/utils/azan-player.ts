import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import { getAzanSound } from '@/constants/azan-sounds';

let currentSound: Audio.Sound | null = null;
let isPlaying = false;

export async function playAzan(soundId: string): Promise<void> {
  try {
    await stopAzan();

    if (Platform.OS !== 'web') {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });
    }

    const azan = getAzanSound(soundId);
    const { sound } = await Audio.Sound.createAsync(azan.source, { shouldPlay: true, volume: 1.0 });

    currentSound = sound;
    isPlaying = true;

    sound.setOnPlaybackStatusUpdate((status) => {
      if (!status.isLoaded) return;
      if (status.didJustFinish) {
        isPlaying = false;
        sound.unloadAsync().catch(() => {});
        currentSound = null;
      }
    });
  } catch (error) {
    console.log('[Azan] Playback error:', error);
    isPlaying = false;
    currentSound = null;
    throw error;
  }
}

export async function stopAzan(): Promise<void> {
  if (currentSound) {
    try {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
    } catch (e) {
      console.log('[Azan] Stop error:', e);
    }
    currentSound = null;
    isPlaying = false;
  }
}

export function isAzanPlaying(): boolean {
  return isPlaying;
}
