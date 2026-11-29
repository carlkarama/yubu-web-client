import { describe, it, expect } from 'vitest';
import {
  makeElement,
  makeConnector,
  moveSelection,
  removeSelection,
  duplicateSelection,
  groupSelection,
  ungroupSelection,
  screenToWorld,
  connectorPoints,
  fitCamera,
  wrapText,
} from './sceneCommands';
import { initialHistory, commitHistory, undoHistory, redoHistory } from './sceneHistory';
import { validateScene } from '../documents/domain/document';
const fixture = () => {
  const a = makeElement('rectangle', -100, 50),
    b = makeElement('note', 300, 100);
  return { elements: [a, b], connectors: [makeConnector(a.id, b.id)] };
};
describe('canonical scene engine', () => {
  it('updates attached endpoints and atomically deletes their bindings', () => {
    const s = fixture();
    const moved = moveSelection(s, [s.elements[0].id], 40, 20);
    expect(connectorPoints(moved.connectors[0], moved)?.a.x).toBe(120);
    const removed = removeSelection(s, [s.elements[0].id]);
    expect(removed.connectors).toHaveLength(0);
    expect(validateScene(removed, [])).toEqual(removed);
  });
  it('duplicates only internal bindings with fresh identities', () => {
    const s = fixture();
    const one = duplicateSelection(s, [s.elements[0].id]);
    expect(one.scene.connectors).toHaveLength(1);
    const both = duplicateSelection(
      s,
      s.elements.map((e) => e.id),
    );
    expect(both.scene.connectors).toHaveLength(2);
    expect(both.scene.connectors[1].sourceId).not.toBe(s.elements[0].id);
    const copies = both.scene.elements.filter((e) => both.ids.includes(e.id));
    expect(Math.min(...copies.map((e) => e.zIndex))).toBeGreaterThan(
      Math.max(...s.elements.map((e) => e.zIndex)),
    );
    expect(validateScene(both.scene, [])).toBeTruthy();
  });
  it('groups without moving children and moves a group as one unit', () => {
    const s = fixture();
    const grouped = groupSelection(
      s,
      s.elements.map((e) => e.id),
    );
    const frame = grouped.elements.find((e) => e.kind === 'frame');
    expect(frame).toBeTruthy();
    if (!frame) throw Error();
    const moved = moveSelection(grouped, [frame.id], 80, -40);
    expect(moved.elements.find((e) => e.id === s.elements[0].id)?.x).toBe(-20);
    expect(
      ungroupSelection(grouped, [frame.id]).elements.map((e) => ({ ...e, parentFrameId: null })),
    ).toEqual(s.elements);
  });
  it('preserves world geometry across zoom extremes and negative coordinates', () => {
    for (const zoom of [0.1, 1, 4]) {
      expect(screenToWorld({ x: 40, y: 60 }, { x: 50, y: 80, zoom })).toEqual({
        x: -10 / zoom,
        y: -20 / zoom,
      });
    }
    expect(fitCamera(fixture(), 800, 600).zoom).toBeGreaterThan(0);
  });
  it('coalesces typing, treats gestures atomically, and clears redo', () => {
    const s = fixture();
    let h = initialHistory(s);
    h = commitHistory(h, moveSelection(s, [s.elements[0].id], 1, 0), 'typing', 10);
    h = commitHistory(h, moveSelection(s, [s.elements[0].id], 2, 0), 'typing', 20);
    expect(h.past).toHaveLength(1);
    expect(undoHistory(h).present).toEqual(s);
    expect(redoHistory(undoHistory(h)).present).toEqual(h.present);
    h = commitHistory(undoHistory(h), moveSelection(s, [s.elements[0].id], 4, 0));
    expect(h.future).toHaveLength(0);
  });
  it('retains at least 100 undo steps', () => {
    const s = fixture();
    let h = initialHistory(s);
    for (let i = 1; i <= 130; i++) h = commitHistory(h, moveSelection(s, [s.elements[0].id], i, 0));
    for (let i = 0; i < 130; i++) h = undoHistory(h);
    expect(h.present).toEqual(s);
  });
});

it('keeps fitting words whole while wrapping narrow diagram labels', () => {
  expect(wrapText('Ready to build?', 100, 16)).toEqual(['Ready', 'to', 'build?']);
  expect(wrapText('abcdefghij', 60, 16)).toEqual(['abc', 'def', 'ghi', 'j']);
});

it('never splits flag pairs, skin tones or joined emojis when wrapping text', () => {
  expect(wrapText('🇨🇳🇺🇸🇪🇺', 38, 16)).toEqual(['🇨🇳', '🇺🇸', '🇪🇺']);
  expect(wrapText('👩🏽‍💻✅', 38, 16)).toEqual(['👩🏽‍💻', '✅']);
  expect(wrapText('⚠️\n🇺🇬', 38, 16)).toEqual(['⚠️', '🇺🇬']);
});
