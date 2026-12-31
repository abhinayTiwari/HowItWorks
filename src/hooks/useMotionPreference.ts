import { useEffect, useState } from 'react';
import { usePreferences } from '../storage/preferences';
export function useMotionPreference() {
  const { data } = usePreferences();
  const [system, setSystem] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { const query = matchMedia('(prefers-reduced-motion: reduce)'); const change = () => setSystem(query.matches); query.addEventListener('change', change); return () => query.removeEventListener('change', change); }, []);
  return data.reducedMotion || system;
}
