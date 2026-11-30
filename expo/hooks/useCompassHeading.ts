import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { Magnetometer, Accelerometer } from 'expo-sensors';
import { toTrueHeading } from '@/utils/redesign-helpers';

/** Device compass heading (0-360, 0 = true north once `declination` is passed) with a rough accuracy level.
 * Shared by the Qibla tab and the Home mini compass. Pass enabled=false to
 * stop the sensors (e.g. when the screen is not focused). */
function computeTiltCompensatedHeading(
  acc: { x: number; y: number; z: number },
  mag: { x: number; y: number; z: number },
): number | null {
  const { x: ax, y: ay, z: az } = acc;
  const { x: mx, y: my, z: mz } = mag;
  const Hx = my * az - mz * ay;
  const Hy = mz * ax - mx * az;
  const Hz = mx * ay - my * ax;
  const normH = Math.sqrt(Hx * Hx + Hy * Hy + Hz * Hz);
  if (normH < 0.1) return null;
  const normA = Math.sqrt(ax * ax + ay * ay + az * az);
  if (normA < 0.1) return null;
  const invH = 1.0 / normH;
  const invA = 1.0 / normA;
  const ey = Hy * invH;
  const ez = Hz * invH;
  const ex = Hx * invH;
  const gx = ax * invA;
  const gz = az * invA;
  const Ny = gz * ex - gx * ez;
  let heading = Math.atan2(ey, Ny) * (180 / Math.PI);
  return (heading + 360) % 360;
}

function simpleHeadingFromMag(mag: { x: number; y: number; z: number }): number {
  let angle = Math.atan2(-mag.x, mag.y) * (180 / Math.PI);
  return (angle + 360) % 360;
}

export function useCompassHeading(enabled: boolean = true, declination: number = 0) {
  const [heading, setHeading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<'low' | 'medium' | 'high'>('low');
  const [retryKey, setRetryKey] = useState(0);
  const magRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const accelRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const headingReceived = useRef(false);
  const mountedRef = useRef(true);

  const retry = useCallback(() => {
    setError(null);
    setHeading(null);
    headingReceived.current = false;
    magRef.current = null;
    accelRef.current = null;
    setRetryKey(k => k + 1);
  }, []);

  useEffect(() => {
    let magSub: { remove: () => void } | null = null;
    let accelSub: { remove: () => void } | null = null;
    let cleanupWeb: (() => void) | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    mountedRef.current = true;

    function updateHeading() {
      if (!mountedRef.current) return;
      const mag = magRef.current;
      const acc = accelRef.current;
      if (mag && acc) {
        const h = computeTiltCompensatedHeading(acc, mag);
        if (h !== null) {
          headingReceived.current = true;
          setHeading(h);
          setError(null);
          const magnitude = Math.sqrt(mag.x ** 2 + mag.y ** 2 + mag.z ** 2);
          if (magnitude > 25 && magnitude < 65) setAccuracy('high');
          else if (magnitude > 10 && magnitude < 100) setAccuracy('medium');
          else setAccuracy('low');
          return;
        }
      }
      if (mag) {
        const h = simpleHeadingFromMag(mag);
        headingReceived.current = true;
        setHeading(h);
        setError(null);
        setAccuracy('low');
      }
    }

    async function startNativeCompass() {
      try {
        let magAvailable = false;
        let accelAvailable = false;
        try { magAvailable = await Magnetometer.isAvailableAsync(); } catch (e) { console.warn('[Qibla] mag check error:', e); }
        try { accelAvailable = await Accelerometer.isAvailableAsync(); } catch (e) { console.warn('[Qibla] accel check error:', e); }
        if (!magAvailable) { if (mountedRef.current) setError('Magnetometer not available. Showing calculated direction.'); return; }
        try { Magnetometer.setUpdateInterval(150); } catch (e) { console.warn('[Qibla] interval error:', e); }
        try {
          magSub = Magnetometer.addListener((data) => { if (!mountedRef.current) return; magRef.current = data; updateHeading(); });
        } catch (e) { if (mountedRef.current) setError('Failed to start magnetometer.'); return; }
        if (accelAvailable) {
          try {
            Accelerometer.setUpdateInterval(150);
            accelSub = Accelerometer.addListener((data) => { if (!mountedRef.current) return; accelRef.current = data; updateHeading(); });
          } catch (e) { console.warn('[Qibla] Accelerometer failed:', e); }
        }
        timeoutId = setTimeout(() => { if (mountedRef.current && !headingReceived.current) setError('Compass not responding. Move device in figure-8 pattern.'); }, 5000);
      } catch (e) { if (mountedRef.current) setError('Failed to start compass.'); }
    }

    function startWebCompass() {
      try {
        const handleOrientation = (event: DeviceOrientationEvent) => {
          if (!mountedRef.current) return;
          let alpha: number | null = null;
          if ((event as any).webkitCompassHeading !== undefined) alpha = (event as any).webkitCompassHeading as number;
          else if (event.alpha !== null && event.alpha !== undefined) alpha = (360 - event.alpha) % 360;
          if (alpha !== null) { headingReceived.current = true; setHeading(alpha); setAccuracy(event.absolute ? 'high' : 'medium'); setError(null); }
        };
        const init = async () => {
          try {
            if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
              const permission = await (DeviceOrientationEvent as any).requestPermission();
              if (permission === 'granted') window.addEventListener('deviceorientation', handleOrientation, true);
              else { if (mountedRef.current) setError('Compass permission denied'); return; }
            } else { window.addEventListener('deviceorientation', handleOrientation, true); }
            cleanupWeb = () => { window.removeEventListener('deviceorientation', handleOrientation, true); };
            timeoutId = setTimeout(() => { if (mountedRef.current && !headingReceived.current) setError('Compass not available. Showing calculated direction.'); }, 3000);
          } catch { if (mountedRef.current) setError('Compass not available.'); }
        };
        init();
      } catch { if (mountedRef.current) setError('Compass not available.'); }
    }

    if (!enabled) return;
    if (Platform.OS === 'web') startWebCompass();
    else startNativeCompass();

    return () => {
      mountedRef.current = false;
      if (timeoutId) clearTimeout(timeoutId);
      if (magSub) { try { magSub.remove(); } catch {} }
      if (accelSub) { try { accelSub.remove(); } catch {} }
      if (cleanupWeb) cleanupWeb();
    };
  }, [retryKey, enabled]);

  // Sensors give magnetic north; add the location's declination for true north,
  // which is what the Qibla bearing is measured from.
  const trueHeading = heading === null ? null : toTrueHeading(heading, declination);
  return { heading: trueHeading, error, accuracy, retry };
}
