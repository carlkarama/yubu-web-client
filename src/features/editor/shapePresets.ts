import { makeElement } from './sceneCommands';
import { shapeNames, type BoardElement, type Style } from '../documents/domain/document';
export const presetCategories = ['All', 'Icons', 'Status', 'Arrows', 'Shapes', 'Emojis'] as const;
type Category = Exclude<(typeof presetCategories)[number], 'All'>;
type Preset = {
  id: string;
  name: string;
  category: Category;
  keywords?: string;
  shape?: (typeof shapeNames)[number];
  emoji?: string;
  width?: number;
  height?: number;
  text?: string;
  style?: Partial<Style>;
};
export const shapePresets: readonly Preset[] = [
  { id: 'person', name: 'Person', category: 'Icons' },
  { id: 'ai-chip', name: 'AI chip', category: 'Icons' },
  { id: 'bank', name: 'Bank', category: 'Icons' },
  { id: 'umbrella', name: 'Umbrella', category: 'Icons', keywords: 'insurance protection' },
  { id: 'dollar-sign', name: 'Dollar sign', category: 'Icons', keywords: 'money finance' },
  { id: 'dollar-coin', name: 'Dollar coin', category: 'Icons', keywords: 'money finance' },
  { id: 'government-building', name: 'Government building', category: 'Icons' },
  {
    id: 'check',
    name: 'Check',
    category: 'Status',
    keywords: 'done complete tick',
    style: { stroke: '#17b55b', strokeWidth: 3 },
  },
  {
    id: 'check-circle',
    name: 'Check circle',
    category: 'Status',
    keywords: 'done complete tick success',
    style: { stroke: '#17b55b', strokeWidth: 3 },
  },
  {
    id: 'clock',
    name: 'Clock',
    category: 'Status',
    keywords: 'pending waiting scheduled',
    style: { stroke: '#e7a922', strokeWidth: 3 },
  },
  {
    id: 'alert-circle',
    name: 'Alert circle',
    category: 'Status',
    keywords: 'warning blocked risk attention',
    style: { stroke: '#ff5656', strokeWidth: 3 },
  },
  {
    id: 'calendar',
    name: 'Calendar',
    category: 'Status',
    keywords: 'date event schedule',
    style: { strokeWidth: 3 },
  },
  {
    id: 'progress',
    name: 'Progress burst',
    category: 'Status',
    keywords: 'loading spinner active in progress',
    style: { stroke: '#398be0', strokeWidth: 3 },
  },
  {
    id: 'minus',
    name: 'Minus',
    category: 'Status',
    keywords: 'unknown unverified inactive',
    style: { strokeWidth: 3 },
  },
  { id: 'arrow-down', name: 'Down arrow', category: 'Arrows' },
  { id: 'arrow-up', name: 'Up arrow', category: 'Arrows' },
  { id: 'arrow-left', name: 'Left arrow', category: 'Arrows' },
  { id: 'arrow-right', name: 'Right arrow', category: 'Arrows' },
  {
    id: 'arrow-down-circle',
    name: 'Down arrow circle',
    category: 'Arrows',
    keywords: 'income receipt timeline',
    style: { stroke: '#17b55b', strokeWidth: 3 },
  },
  {
    id: 'arrows-up-down',
    name: 'Two-way arrows',
    category: 'Arrows',
    keywords: 'bidirectional exchange flow',
  },
  {
    id: 'refresh',
    name: 'Refresh',
    category: 'Arrows',
    keywords: 'sync reconciliation cycle repeat',
    style: { stroke: '#398be0', strokeWidth: 3 },
  },
  { id: 'line', name: 'Line', category: 'Shapes' },
  {
    id: 'vertical-line',
    name: 'Vertical line',
    category: 'Shapes',
    keywords: 'timeline axis divider',
    width: 24,
    height: 260,
    text: '',
  },
  { id: 'bracket', name: 'Bracket', category: 'Shapes' },
  { id: 'dashed-rectangle', name: 'Dashed rectangle', category: 'Shapes' },
  {
    id: 'bar',
    shape: 'rectangle',
    name: 'Colored bar',
    category: 'Shapes',
    width: 320,
    height: 60,
    text: '',
    style: { fill: '#298cfa', strokeWidth: 0 },
  },
  { id: 'ellipse', name: 'Ellipse', category: 'Shapes' },
  { id: 'diamond', name: 'Diamond', category: 'Shapes' },
  {
    id: 'card',
    shape: 'rectangle',
    name: 'Rounded card',
    category: 'Shapes',
    keywords: 'panel container process box',
    width: 360,
    height: 140,
    text: 'Add your label',
    style: { fill: '#151515', stroke: '#686868', textColor: '#f2f2f2' },
  },
  {
    id: 'pill',
    name: 'Pill',
    category: 'Shapes',
    keywords: 'capsule status badge',
    width: 220,
    height: 60,
    text: '',
    style: { fill: '#347e59', strokeWidth: 0 },
  },
  {
    id: 'dot',
    shape: 'ellipse',
    name: 'Timeline dot',
    category: 'Shapes',
    keywords: 'marker circle point',
    width: 28,
    height: 28,
    text: '',
    style: { fill: '#347e59', strokeWidth: 0 },
  },
  {
    id: 'slider',
    name: 'Slider track',
    category: 'Shapes',
    keywords: 'range knob budget control',
    width: 320,
    height: 54,
    text: '',
    style: { fill: '#ffffff', stroke: '#444444' },
  },
  {
    id: 'quadrant-grid',
    name: 'Quadrant grid',
    category: 'Shapes',
    keywords: 'matrix axes chart four square',
    width: 360,
    height: 360,
    text: '',
    style: { strokeWidth: 2 },
  },
  {
    id: 'emoji-china',
    name: 'China flag',
    category: 'Emojis',
    emoji: '🇨🇳',
    keywords: 'country chinese',
  },
  {
    id: 'emoji-us',
    name: 'United States flag',
    category: 'Emojis',
    emoji: '🇺🇸',
    keywords: 'usa american country',
  },
  {
    id: 'emoji-eu',
    name: 'European Union flag',
    category: 'Emojis',
    emoji: '🇪🇺',
    keywords: 'europe eu',
  },
  { id: 'emoji-uganda', name: 'Uganda flag', category: 'Emojis', emoji: '🇺🇬', keywords: 'country' },
  {
    id: 'emoji-south-sudan',
    name: 'South Sudan flag',
    category: 'Emojis',
    emoji: '🇸🇸',
    keywords: 'country',
  },
  {
    id: 'emoji-congo',
    name: 'DR Congo flag',
    category: 'Emojis',
    emoji: '🇨🇩',
    keywords: 'country democratic republic congo',
  },
  {
    id: 'emoji-check',
    name: 'Check emoji',
    category: 'Emojis',
    emoji: '✅',
    keywords: 'done complete tick',
  },
  {
    id: 'emoji-warning',
    name: 'Warning emoji',
    category: 'Emojis',
    emoji: '⚠️',
    keywords: 'risk alert',
  },
  {
    id: 'emoji-calendar',
    name: 'Calendar emoji',
    category: 'Emojis',
    emoji: '📅',
    keywords: 'date schedule',
  },
  {
    id: 'emoji-money',
    name: 'Money emoji',
    category: 'Emojis',
    emoji: '💰',
    keywords: 'finance income cash',
  },
  {
    id: 'emoji-idea',
    name: 'Idea emoji',
    category: 'Emojis',
    emoji: '💡',
    keywords: 'light bulb brainstorm',
  },
  {
    id: 'emoji-celebrate',
    name: 'Celebration emoji',
    category: 'Emojis',
    emoji: '🎉',
    keywords: 'party success',
  },
];
export function presetElement(id: string): BoardElement {
  const preset = shapePresets.find((p) => p.id === id);
  if (!preset) throw new Error('This preset is unavailable.');
  if (preset.emoji) {
    const element = makeElement('text', 0, 0);
    if (element.kind !== 'text') throw new Error('Emoji text is unavailable.');
    return {
      ...element,
      text: preset.emoji,
      width: 120,
      height: 110,
      style: { ...element.style, fontSize: 64 },
    };
  }
  const element = makeElement(preset.shape ?? shapeNamesForPreset(preset.id), 0, 0);
  if (element.kind !== 'shape') throw new Error('This preset is unavailable.');
  return {
    ...element,
    width: preset.width ?? element.width,
    height: preset.height ?? element.height,
    text: preset.text ?? element.text,
    style: { ...element.style, ...preset.style },
  };
}
// Fail closed if a catalog entry is accidentally given an unknown shape.
function shapeNamesForPreset(id: string) {
  const shape = shapeNames.find((name) => name === id);
  if (!shape) throw new Error('Unknown preset shape.');
  return shape;
}
