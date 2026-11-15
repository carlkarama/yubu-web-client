import { describe, it, expect } from 'vitest';
import {
  newDocument,
  validateScene,
  validateFile,
  defaultStyle,
  copyFile,
  type BoardElement,
} from './document';
const shape = (): BoardElement => ({
  id: crypto.randomUUID(),
  kind: 'shape',
  shape: 'rectangle',
  text: 'Hello',
  x: -100,
  y: 0,
  width: 180,
  height: 100,
  rotation: 0,
  zIndex: 1,
  parentFrameId: null,
  style: { ...defaultStyle },
});
describe('document integrity', () => {
  it('allows an empty scene and negative world coordinates', () => {
    expect(validateScene({ elements: [shape()], connectors: [] }, []).elements[0].x).toBe(-100);
    expect(validateFile(newDocument(), []).document.name).toBe('Untitled board');
  });
  it('rejects duplicate IDs, nonfinite geometry and executable fields', () => {
    const a = shape();
    expect(() => validateScene({ elements: [a, a], connectors: [] }, [])).toThrow('Duplicate');
    expect(() => validateScene({ elements: [{ ...a, x: NaN }], connectors: [] }, [])).toThrow();
    expect(() =>
      validateScene({ elements: [{ ...a, html: '<script/>' }], connectors: [] }, []),
    ).toThrow();
  });
  it('rejects dangling, self and duplicate directed connections', () => {
    const a = shape();
    const b = shape();
    const c = {
      id: crypto.randomUUID(),
      sourceId: a.id,
      targetId: b.id,
      sourceAnchor: [1, 0.5],
      targetAnchor: [0, 0.5],
      route: 'elbow',
      label: '',
      arrowEnd: 'target',
      style: defaultStyle,
      zIndex: 0,
    };
    expect(() => validateScene({ elements: [a], connectors: [c] }, [])).toThrow('endpoints');
    expect(() =>
      validateScene({ elements: [a, b], connectors: [c, { ...c, id: crypto.randomUUID() }] }, []),
    ).toThrow('already');
    expect(() =>
      validateScene({ elements: [a], connectors: [{ ...c, targetId: a.id }] }, []),
    ).toThrow('endpoints');
  });
  it('rejects nested frames and unknown document versions', () => {
    const a = shape();
    const f = { ...a, kind: 'frame', title: 'Group', text: undefined };
    expect(() => validateScene({ elements: [f], connectors: [] }, [])).toThrow();
    expect(() => validateFile({ ...newDocument(), schemaVersion: 2 }, [])).toThrow(
      'different version',
    );
  });
  it('duplicates identities while preserving semantic content', () => {
    const a = shape();
    const file = {
      document: newDocument('Original', { elements: [a], connectors: [] }),
      assets: [],
    };
    const copy = copyFile(file);
    expect(copy.document.id).not.toBe(file.document.id);
    expect(copy.document.scene.elements[0].id).not.toBe(a.id);
    expect(copy.document.scene.elements[0]).toMatchObject({ text: 'Hello', x: -100 });
  });
});

describe('import safety boundaries', () => {
  it('rejects oversized element counts and missing asset references before persistence', () => {
    const a = shape();
    expect(() =>
      validateScene(
        {
          elements: Array.from({ length: 2001 }, () => ({ ...a, id: crypto.randomUUID() })),
          connectors: [],
        },
        [],
      ),
    ).toThrow();
    expect(() =>
      validateScene(
        {
          elements: [
            {
              id: a.id,
              kind: 'image',
              x: 0,
              y: 0,
              width: 10,
              height: 10,
              rotation: 0,
              zIndex: 0,
              parentFrameId: null,
              assetId: crypto.randomUUID(),
              altText: 'Untrusted',
            },
          ],
          connectors: [],
        },
        [],
      ),
    ).toThrow('Missing image');
  });
});
