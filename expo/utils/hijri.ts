export interface HijriDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
  monthNameAr: string;
}

const HIJRI_MONTHS = [
  { en: 'Muharram', ar: 'محرم' },
  { en: 'Safar', ar: 'صفر' },
  { en: "Rabi' al-Awwal", ar: 'ربيع الأول' },
  { en: "Rabi' al-Thani", ar: 'ربيع الثاني' },
  { en: 'Jumada al-Ula', ar: 'جمادى الأولى' },
  { en: 'Jumada al-Thani', ar: 'جمادى الثانية' },
  { en: 'Rajab', ar: 'رجب' },
  { en: "Sha'ban", ar: 'شعبان' },
  { en: 'Ramadan', ar: 'رمضان' },
  { en: 'Shawwal', ar: 'شوال' },
  { en: "Dhul Qi'dah", ar: 'ذو القعدة' },
  { en: 'Dhul Hijjah', ar: 'ذو الحجة' },
];

/** Tabular (arithmetic) Islamic calendar. Kept as the fallback when the platform has
 * no Umm al-Qura calendar; it is usually 1 day ahead of Umm al-Qura. */
export function tabularHijri(date: Date): HijriDate {
  const gd = date.getDate();
  const gm = date.getMonth();
  const gy = date.getFullYear();

  let jd = Math.floor((1461 * (gy + 4800 + Math.floor((gm - 13) / 12))) / 4)
    + Math.floor((367 * (gm - 1 - 12 * Math.floor((gm - 13) / 12))) / 12)
    - Math.floor((3 * Math.floor((gy + 4900 + Math.floor((gm - 13) / 12)) / 100)) / 4)
    + gd - 32075;

  jd = jd - 1948440 + 10632;
  const n = Math.floor((jd - 1) / 10631);
  jd = jd - 10631 * n + 354;

  const j = Math.floor((10985 - jd) / 5316)
    * Math.floor((50 * jd) / 17719)
    + Math.floor(jd / 5670) * Math.floor((43 * jd) / 15238);

  jd = jd - Math.floor((30 - j) / 15)
    * Math.floor((17719 * j) / 50)
    - Math.floor(j / 16) * Math.floor((15238 * j) / 43)
    + 29;

  const hm = Math.floor((24 * jd) / 709);
  const hd = jd - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;

  const monthIdx = Math.max(0, Math.min(11, hm - 1));

  return {
    year: hy,
    month: hm,
    day: hd,
    monthName: HIJRI_MONTHS[monthIdx].en,
    monthNameAr: HIJRI_MONTHS[monthIdx].ar,
  };
}

let umalquraFmt: Intl.DateTimeFormat | null | undefined;

function hijriFromParts(parts: Intl.DateTimeFormatPart[]): { year: number; month: number; day: number } | null {
  const num = (type: string) => {
    const v = parts.find((p) => p.type === type)?.value;
    return v ? parseInt(v.replace(/[^0-9]/g, ''), 10) : NaN;
  };
  const year = num('year'); const month = num('month'); const day = num('day');
  if (!(year > 1300 && year < 1700 && month >= 1 && month <= 12 && day >= 1 && day <= 30)) return null;
  return { year, month, day };
}

/** Umm al-Qura formatter from the platform (ICU on Android, Foundation on iOS), or
 * null when the platform ignores the calendar. Self-checked once against a known
 * date so a platform that silently falls back to Gregorian is never used. */
function getUmalqura(): Intl.DateTimeFormat | null {
  if (umalquraFmt !== undefined) return umalquraFmt;
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const check = hijriFromParts(f.formatToParts(new Date(Date.UTC(2026, 10, 30, 12))));
    umalquraFmt = check && check.year === 1448 && check.month === 6 && check.day === 20 ? f : null;
  } catch {
    umalquraFmt = null;
  }
  return umalquraFmt;
}

/**
 * Hijri date for a local calendar day. Uses the Umm al-Qura calendar when the
 * platform provides it, else the tabular calendar. `adjustDays` (-2..+2) lets
 * people match their local moon sighting, which can differ by a day or two.
 */
export function gregorianToHijri(date: Date, adjustDays = 0): HijriDate {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate() + Math.round(adjustDays), 12);
  const f = getUmalqura();
  if (f) {
    const p = hijriFromParts(f.formatToParts(new Date(Date.UTC(local.getFullYear(), local.getMonth(), local.getDate(), 12))));
    if (p) {
      const m = HIJRI_MONTHS[p.month - 1];
      return { ...p, monthName: m.en, monthNameAr: m.ar };
    }
  }
  return tabularHijri(local);
}

export function formatHijriDate(hijri: HijriDate): string {
  return `${hijri.day} ${hijri.monthName} ${hijri.year} AH`;
}

export function getHijriMonthName(month: number): { en: string; ar: string } {
  return HIJRI_MONTHS[Math.max(0, Math.min(11, month - 1))];
}
