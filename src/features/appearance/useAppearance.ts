import { createContext, useContext } from 'react';
import type { Appearance, AppearancePreference } from './appearance';
export const AppearanceContext = createContext<{
  preference: AppearancePreference;
  resolved: Appearance;
  setPreference: (value: AppearancePreference) => void;
  sessionOnly: boolean;
} | null>(null);
export function useAppearance() {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error('Appearance controls require the app appearance provider.');
  return value;
}
