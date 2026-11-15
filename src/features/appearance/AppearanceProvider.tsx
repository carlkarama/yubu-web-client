import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  appearanceKey,
  appearancePreference,
  resolveAppearance,
  type AppearancePreference,
} from './appearance';
import { AppearanceContext } from './useAppearance';
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [preference, setMode] = useState(() =>
    appearancePreference(document.documentElement.dataset.appearance),
  );
  const [systemDark, setSystemDark] = useState(
    () => matchMedia('(prefers-color-scheme: dark)').matches,
  );
  const [sessionOnly, setSessionOnly] = useState(
    document.documentElement.dataset.appearanceStorage === 'unavailable',
  );
  const resolved = resolveAppearance(preference, systemDark);
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.appearance = preference;
    document.documentElement.style.colorScheme = resolved;
  }, [preference, resolved]);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const changed = () => setSystemDark(media.matches);
    const stored = (event: StorageEvent) => {
      if (event.key === appearanceKey || event.key === null)
        setMode(appearancePreference(event.newValue));
    };
    media.addEventListener('change', changed);
    window.addEventListener('storage', stored);
    return () => {
      media.removeEventListener('change', changed);
      window.removeEventListener('storage', stored);
    };
  }, []);
  const setPreference = useCallback((value: AppearancePreference) => {
    setMode(value);
    try {
      localStorage.setItem(appearanceKey, value);
      setSessionOnly(false);
    } catch {
      setSessionOnly(true);
    }
  }, []);
  return (
    <AppearanceContext.Provider value={{ preference, resolved, setPreference, sessionOnly }}>
      {children}
    </AppearanceContext.Provider>
  );
}
