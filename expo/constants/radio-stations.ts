/**
 * Live Quran radio stations from the public radio directory published by
 * mp3quran.net (Quran Audio Library) at https://www.mp3quran.net/api/v3/radios.
 * Streams play directly from mp3quran's servers (qurango.net); nothing is rehosted.
 * The featured list ships with the app so radio works even if the directory is
 * unreachable; the full directory is loaded on demand.
 */
export interface RadioStation {
  id: number;
  name: string;
  /** Primary stream URL (https). */
  url: string;
}

export const RADIO_DIRECTORY_URL = 'https://www.mp3quran.net/api/v3/radios?language=eng';
export const RADIO_CREDIT = 'Streams from the mp3quran.net (Quran Audio Library) public radio directory';

/** Health-checked 30 Nov 2026 on qurango.net. First entry is the default (the
 * station the app has always played). */
export const FEATURED_STATIONS: RadioStation[] = [
  { id: 123, name: 'Short recitations (Tarateel)', url: 'https://qurango.net/radio/tarateel' },
  { id: 79, name: 'Mishary Alafasy', url: 'https://qurango.net/radio/mishary_alafasi' },
  { id: 32, name: 'Abdulbasit Abdulsamad', url: 'https://qurango.net/radio/abdulbasit_abdulsamad' },
  { id: 69, name: 'Mohammed Siddiq Al-Minshawi', url: 'https://qurango.net/radio/mohammed_siddiq_alminshawi' },
  { id: 18, name: 'Saud Al-Shuraim', url: 'https://qurango.net/radio/saud_alshuraim' },
  { id: 63, name: 'Maher Al-Muaiqly', url: 'https://qurango.net/radio/maher' },
  { id: 109046, name: 'Quran with English translation (AbdulBasit)', url: 'https://qurango.net/radio/translation_quran_english_basit' },
  { id: 109048, name: 'Quran with English translation (Walk)', url: 'https://qurango.net/radio/translation_quran_english_walk_basit' },
  { id: 109039, name: 'Quran with Urdu translation', url: 'https://qurango.net/radio/translation_quran_urdu_basit' },
  { id: 109051, name: 'Quran with Turkish translation', url: 'https://qurango.net/radio/translation_quran_turkish' },
  { id: 109055, name: 'Quran with French translation', url: 'https://qurango.net/radio/translation_quran_french' },
];

export const DEFAULT_STATION = FEATURED_STATIONS[0];

/** URLs to try for a station, in order: the given URL, then the other mirror. */
export function streamCandidates(url: string): string[] {
  const out = [url];
  const m = url.match(/^https:\/\/(backup\.)?qurango\.net\/radio\/(.+)$/i);
  if (m) {
    const path = m[2];
    const main = `https://qurango.net/radio/${path}`;
    const backup = `https://backup.qurango.net/radio/${path}`;
    for (const u of [main, backup]) if (!out.includes(u)) out.push(u);
  }
  return out.filter((u) => u.startsWith('https://'));
}

/** Validates and normalises the directory response; drops anything that is not an
 * https stream. Returns [] on unexpected data. */
export function parseDirectory(json: unknown): RadioStation[] {
  const list = (json as { radios?: unknown })?.radios;
  if (!Array.isArray(list)) return [];
  const out: RadioStation[] = [];
  for (const r of list) {
    const id = Number((r as any)?.id);
    const name = typeof (r as any)?.name === 'string' ? (r as any).name.trim() : '';
    let url = typeof (r as any)?.url === 'string' ? (r as any).url.trim() : '';
    if (!Number.isFinite(id) || !name || !/^https:\/\//i.test(url)) continue;
    url = url.replace(/^https:\/\/backup\.qurango\.net\//i, 'https://qurango.net/');
    out.push({ id, name: name.replace(/^-+|-+$/g, '').trim() || name, url });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
