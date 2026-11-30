const primary = '#6B9E91';
const primaryLight = '#7BAFA2';
const primaryDark = '#5A8B7E';
const gold = '#C4A265';
const goldLight = '#D4B880';
const danger = '#D4574E';
// Fill for buttons/chips that carry white text: white on it is 4.9:1 (WCAG AA).
const primaryFill = '#51786E';
// Text on gold fills (white on gold is only 2.4:1).
const onGold = '#1A1A1C';

export default {
  primary,
  primaryLight,
  primaryDark,
  gold,
  goldLight,
  danger,
  primaryFill,
  onGold,
  light: {
    background: '#F7F6F3',
    surface: '#FFFFFF',
    surfaceSecondary: '#EFEEE9',
    text: '#1A1A1C',
    textSecondary: '#505053',
    textTertiary: '#6C6C6E',
    border: '#E3E2DD',
    tint: primary,
    tabBar: '#FFFFFF',
    tabBarInactive: '#6C6C6E',
    cardShadow: 'rgba(0,0,0,0.04)',
    // Accent colours for TEXT; each is at least 4.5:1 on this theme's backgrounds.
    accentText: '#47766C',
    goldText: '#856E45',
    dangerText: '#BD4D45',
    // Redesign tokens
    active: '#EAF2EF',
    heroFrom: '#51786E',
    heroTo: '#41675D',
    decor: 'rgba(107,158,145,0.12)',
    shadow: 'rgba(32,37,36,0.06)',
  },
  dark: {
    background: '#1A1A1C',
    surface: '#2A2A2C',
    surfaceSecondary: '#333335',
    text: '#F0EFED',
    textSecondary: '#B5B5B8',
    textTertiary: '#9B9B9D',
    border: '#3A3A3C',
    tint: primaryLight,
    tabBar: '#1A1A1C',
    tabBarInactive: '#9B9B9D',
    cardShadow: 'rgba(0,0,0,0.3)',
    accentText: primaryLight,
    goldText: gold,
    dangerText: '#E07068',
    active: 'rgba(123,175,162,0.16)',
    heroFrom: '#47766C',
    heroTo: '#33584F',
    decor: 'rgba(123,175,162,0.10)',
    shadow: 'rgba(0,0,0,0.35)',
  },
};
