import type { Scene } from '../documents/domain/document';
export type SceneHistory = {
  past: Scene[];
  present: Scene;
  future: Scene[];
  group: string | null;
  at: number;
};
export const initialHistory = (scene: Scene): SceneHistory => ({
  past: [],
  present: scene,
  future: [],
  group: null,
  at: 0,
});
export function commitHistory(
  history: SceneHistory,
  scene: Scene,
  group: string | null = null,
  at = Date.now(),
): SceneHistory {
  if (scene === history.present || JSON.stringify(scene) === JSON.stringify(history.present))
    return history;
  const merge = group !== null && history.group === group && at - history.at < 500;
  return {
    past: merge ? history.past : [...history.past, history.present].slice(-150),
    present: scene,
    future: [],
    group,
    at,
  };
}
export function undoHistory(h: SceneHistory): SceneHistory {
  const last = h.past[h.past.length - 1];
  return last
    ? {
        past: h.past.slice(0, -1),
        present: last,
        future: [h.present, ...h.future],
        group: null,
        at: 0,
      }
    : h;
}
export function redoHistory(h: SceneHistory): SceneHistory {
  const next = h.future[0];
  return next
    ? { past: [...h.past, h.present], present: next, future: h.future.slice(1), group: null, at: 0 }
    : h;
}
