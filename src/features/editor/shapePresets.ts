import { makeElement } from './sceneCommands';
import type { BoardElement } from '../documents/domain/document';
export const shapePresets = [
  { id: 'person', name: 'Person' },
  { id: 'ai-chip', name: 'AI chip' },
  { id: 'line', name: 'Line' },
  { id: 'bracket', name: 'Bracket' },
  { id: 'dashed-rectangle', name: 'Dashed rectangle' },
  { id: 'bar', name: 'Colored bar' },
  { id: 'ellipse', name: 'Ellipse' },
  { id: 'diamond', name: 'Diamond' },
] as const;
export function presetElement(id: (typeof shapePresets)[number]['id']): BoardElement {
  const element = makeElement(id === 'bar' ? 'rectangle' : id, 0, 0);
  if (element.kind !== 'shape') throw new Error('This preset is unavailable.');
  return id === 'bar'
    ? {
        ...element,
        width: 320,
        height: 60,
        text: '',
        style: { ...element.style, fill: '#298cfa', strokeWidth: 0 },
      }
    : element;
}
