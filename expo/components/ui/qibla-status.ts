/** Shared, honest wording for compass state (Home card and Qibla tab).
 * The sensor gives magnetic field strength, not true calibration, so "high"
 * means the field looks normal, not that the reading is guaranteed accurate. */
export type CompassAccuracy = 'low' | 'medium' | 'high';

export function accuracyLabel(a: CompassAccuracy): string {
  return a === 'high' ? 'Normal field' : a === 'medium' ? 'Interference possible' : 'Calibrate compass';
}

/** Turn instruction from the phone's heading to the Qibla bearing. */
export function turnInstruction(qiblaAngle: number, heading: number | null): { text: string; aligned: boolean } | null {
  if (heading === null) return null;
  const rel = (qiblaAngle - heading + 360) % 360;
  if (rel <= 5 || rel >= 355) return { text: 'Facing Qibla', aligned: true };
  return rel <= 180
    ? { text: `Turn right ${Math.round(rel)}°`, aligned: false }
    : { text: `Turn left ${Math.round(360 - rel)}°`, aligned: false };
}
