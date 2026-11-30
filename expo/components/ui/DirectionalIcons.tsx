import React from 'react';
import { I18nManager } from 'react-native';
import { ChevronLeft as LucideLeft, ChevronRight as LucideRight, LucideProps } from 'lucide-react-native';

/** Back/forward chevrons that mirror in right-to-left languages (Arabic, Urdu), so
 * "forward" always points in the reading direction. Same props as lucide icons. */
const flip = (style: LucideProps['style']) => (I18nManager.isRTL ? [{ transform: [{ scaleX: -1 }] }, style] : style);

export function ChevronRight(props: LucideProps) {
  return <LucideRight {...props} style={flip(props.style) as any} />;
}

export function ChevronLeft(props: LucideProps) {
  return <LucideLeft {...props} style={flip(props.style) as any} />;
}
