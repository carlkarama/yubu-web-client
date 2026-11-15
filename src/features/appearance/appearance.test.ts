import { expect, it } from 'vitest';
import { appearancePreference, resolveAppearance } from './appearance';
import { displayStyle, displayTextColor } from '../editor/sceneAppearance';
import { defaultStyle } from '../documents/domain/document';
it('uses system as a safe fallback and respects an explicit override', () => {
  expect(appearancePreference('corrupt')).toBe('system');
  expect(resolveAppearance('system', true)).toBe('dark');
  expect(resolveAppearance('system', false)).toBe('light');
  expect(resolveAppearance('light', true)).toBe('light');
  expect(resolveAppearance('dark', false)).toBe('dark');
});
it('adapts only default unfilled artwork without changing authored styles', () => {
  const before = { ...defaultStyle };
  expect(displayStyle(defaultStyle, 'dark', false)).toEqual(before);
  expect(displayStyle(defaultStyle, 'dark', true).textColor).toBe('#edf2fb');
  expect(displayTextColor('#123456', 'dark')).toBe('#123456');
  expect(displayTextColor(defaultStyle.textColor, 'light')).toBe(defaultStyle.textColor);
  expect(defaultStyle).toEqual(before);
});
