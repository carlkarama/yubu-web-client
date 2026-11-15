import { Moon, Sun } from 'lucide-react';
import { useAppearance } from './useAppearance';
import { appearancePreference } from './appearance';
export function AppearanceControl() {
  const { preference, resolved, setPreference, sessionOnly } = useAppearance();
  return (
    <label
      className="appearance-control"
      title={sessionOnly ? 'Appearance applies for this session' : 'Appearance'}
    >
      {resolved === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
      <select
        aria-label="Appearance"
        value={preference}
        onChange={(e) => setPreference(appearancePreference(e.target.value))}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      {sessionOnly && <span className="appearance-session">This session</span>}
    </label>
  );
}
