'use client';

/**
 * useHaptic — déclenche un retour haptique via la Vibration API.
 * Best-effort : si l'API n'existe pas (Safari iOS hors PWA, etc.) on no-op.
 *
 * Usage :
 *   const haptic = useHaptic();
 *   <button onClick={() => { haptic('tap'); doStuff(); }}>
 */

type HapticIntensity = 'tap' | 'light' | 'medium' | 'success' | 'error';

const PATTERNS: Record<HapticIntensity, number | number[]> = {
  tap: 8,
  light: 12,
  medium: 25,
  success: [15, 40, 15],
  error: [30, 60, 30, 60, 30],
};

export function useHaptic() {
  return (intensity: HapticIntensity = 'tap') => {
    if (typeof window === 'undefined') return;
    if (!('vibrate' in navigator)) return;
    try {
      navigator.vibrate(PATTERNS[intensity]);
    } catch {
      // no-op
    }
  };
}
