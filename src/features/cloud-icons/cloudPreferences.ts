const preferenceKey = 'yubu-cloud-icons-v1';
export type CloudPreferences = { favorites: string[]; recent: string[] };
export function parseCloudPreferences(raw: string | null): CloudPreferences {
  try {
    const parsed: unknown = JSON.parse(raw || '{}');
    if (!parsed || typeof parsed !== 'object') return { favorites: [], recent: [] };
    const list = (value: unknown, max: number) =>
      Array.isArray(value)
        ? [
            ...new Set(
              value.filter((id): id is string => typeof id === 'string' && id.length <= 300),
            ),
          ].slice(0, max)
        : [];
    return {
      favorites: list('favorites' in parsed ? parsed.favorites : [], 100),
      recent: list('recent' in parsed ? parsed.recent : [], 20),
    };
  } catch {
    return { favorites: [], recent: [] };
  }
}
export function readCloudPreferences() {
  try {
    return parseCloudPreferences(localStorage.getItem(preferenceKey));
  } catch {
    return { favorites: [], recent: [] };
  }
}
export function saveCloudPreferences(value: CloudPreferences) {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
