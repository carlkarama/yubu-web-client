export type AppearancePreference = 'system' | 'light' | 'dark';
export type Appearance = 'light' | 'dark';
export const appearanceKey = 'yubu-appearance-v1';
export function appearancePreference(value: unknown): AppearancePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}
export function resolveAppearance(
  preference: AppearancePreference,
  systemDark: boolean,
): Appearance {
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}
