import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useAppearance } from '../../appearance/useAppearance';
import { Minus, Plus, Maximize, MousePointer2 } from 'lucide-react';
import type { Scene, BoardElement } from '../../documents/domain/document';
import { SceneHitAreas } from './SceneHitAreas';
import { InlineNoteEditor } from './InlineNoteEditor';
import { SceneArtwork } from './SceneArtwork';
import {
  fitCamera,
  makeConnector,
  makeElement,
  makeStroke,
  moveSelection,
  removeSelection,
  screenToWorld,
  type Camera,
  type Point,
} from '../sceneCommands';
export type Tool =
  | 'select'
  | 'hand'
  | 'rectangle'
  | 'ellipse'
  | 'diamond'
  | 'note'
  | 'text'
  | 'connector'
  | 'pen'
  | 'eraser';
type Gesture = {
  mode: 'move' | 'pan' | 'create' | 'draw' | 'resize' | 'marquee';
  start: Point;
  screen: Point;
  camera: Camera;
  base: Scene;
  ids: string[];
  element?: BoardElement;
  points: Point[];
  next: Scene;
  moved: boolean;
};
type Props = {
  scene: Scene;
  selected: string[];
  setSelected: (ids: string[]) => void;
  tool: Tool;
  setTool: (tool: Tool) => void;
  readOnly: boolean;
  commit: (scene: Scene) => void;
  assetUrls: Record<string, string>;
  onEdit: () => void;
  onNoteTextChange: (id: string, text: string) => void;
  onEndNoteTyping: () => void;
  onMessage: (message: string) => void;
  onViewportCenter?: (point: Point) => void;
};
export function CanvasSurface({
  scene,
  selected,
  setSelected,
  tool,
  setTool,
  readOnly,
  commit,
  assetUrls,
  onEdit,
  onNoteTextChange,
  onEndNoteTyping,
  onMessage,
  onViewportCenter,
}: Props) {
  const { resolved } = useAppearance();
  const svg = useRef<SVGSVGElement>(null);
  const [noteEditor, setNoteEditor] = useState<{ id: string; selectText: boolean } | null>(null);
  const editingNote =
    !readOnly && tool === 'select' && selected.length === 1 && selected[0] === noteEditor?.id
      ? scene.elements.find(
          (element): element is Extract<BoardElement, { kind: 'note' }> =>
            element.id === noteEditor.id && element.kind === 'note',
        )
      : undefined;
  const editSelected = () => {
    const note =
      selected.length === 1 &&
      scene.elements.find((element) => element.id === selected[0] && element.kind === 'note');
    if (note && !readOnly) setNoteEditor({ id: note.id, selectText: false });
    else onEdit();
  };
  const finishNote = (focusCanvas = false) => {
    setNoteEditor(null);
    onEndNoteTyping();
    if (focusCanvas) requestAnimationFrame(() => svg.current?.focus());
  };
  const [camera, setCamera] = useState<Camera>({ x: 70, y: 70, zoom: 1 });
  const [size, setSize] = useState({ width: 1000, height: 700 });
  useEffect(() => {
    onViewportCenter?.(screenToWorld({ x: size.width / 2, y: size.height / 2 }, camera));
  }, [camera, size, onViewportCenter]);
  const [preview, setPreview] = useState<Scene | null>(null);
  const [marquee, setMarquee] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const keyboardStroke = useRef<{ id: string; points: Point[] } | null>(null);
  const space = useRef(false);
  const [from, setFrom] = useState<string | null>(null);
  const [pointer, setPointer] = useState<Point | null>(null);
  const initialScene = useRef(scene);
  const initialized = useRef(false);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const resize = () => {
      const box = el.getBoundingClientRect();
      setSize({ width: box.width, height: box.height });
      if (!initialized.current && box.width) {
        setCamera(fitCamera(initialScene.current, box.width, box.height));
        initialized.current = true;
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    setFrom(null);
  }, [tool]);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      if (event.target instanceof Element && event.target.closest('.inline-note-input')) return;
      event.preventDefault();
      const r = el.getBoundingClientRect();
      setCamera((c) => {
        if (event.ctrlKey || event.metaKey) {
          const factor = Math.exp(-event.deltaY * 0.01);
          const zoom = Math.max(0.1, Math.min(4, c.zoom * factor));
          const p = screenToWorld({ x: event.clientX - r.left, y: event.clientY - r.top }, c);
          return {
            x: event.clientX - r.left - p.x * zoom,
            y: event.clientY - r.top - p.y * zoom,
            zoom,
          };
        }
        return { ...c, x: c.x - event.deltaX, y: c.y - event.deltaY };
      });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);
  const shown = preview ?? scene;
  const local = (e: ReactPointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  function down(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0 && e.button !== 1) return;
    e.currentTarget.dataset.pointerFocus = 'true';
    e.currentTarget.focus();
    const screen = local(e);
    const p = screenToWorld(screen, camera);
    const target = e.target instanceof Element ? e.target.closest('[data-element]') : null;
    const id = target?.getAttribute('data-element') ?? null;
    if (tool === 'hand' || space.current || e.button === 1) {
      e.preventDefault();
      gesture.current = {
        mode: 'pan',
        start: p,
        screen,
        camera,
        base: scene,
        ids: [],
        points: [],
        next: scene,
        moved: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (readOnly) return;
    if (tool === 'connector') {
      if (!id) return;
      const el = scene.elements.find((el) => el.id === id);
      if (!el || el.kind === 'stroke' || el.kind === 'frame') {
        onMessage('Connect shapes, text, notes or images.');
        return;
      }
      if (!from) {
        setFrom(id);
        onMessage('Choose a destination. Escape cancels.');
      } else {
        commit({ ...scene, connectors: [...scene.connectors, makeConnector(from, id)] });
        setFrom(null);
        setTool('select');
      }
      return;
    }
    if (tool === 'eraser') {
      if (id && scene.elements.find((el) => el.id === id)?.kind === 'stroke')
        commit(removeSelection(scene, [id]));
      return;
    }
    if (tool === 'select') {
      if (id) {
        let ids = e.shiftKey
          ? selected.includes(id)
            ? selected.filter((x) => x !== id)
            : [...selected, id]
          : selected.includes(id)
            ? selected
            : [id];
        setSelected(ids);
        const resize =
          e.target instanceof Element && e.target.getAttribute('data-resize') === 'true';
        if (resize) ids = [id];
        gesture.current = {
          mode: resize ? 'resize' : 'move',
          start: p,
          screen,
          camera,
          base: scene,
          ids,
          points: [],
          next: scene,
          moved: false,
        };
      } else {
        if (!e.shiftKey) setSelected([]);
        gesture.current = {
          mode: 'marquee',
          start: p,
          screen,
          camera,
          base: scene,
          ids: e.shiftKey ? selected : [],
          points: [],
          next: scene,
          moved: false,
        };
      }
    } else if (tool === 'pen')
      gesture.current = {
        mode: 'draw',
        start: p,
        screen,
        camera,
        base: scene,
        ids: [],
        points: [p],
        next: scene,
        moved: false,
      };
    else {
      const el = makeElement(tool, p.x, p.y);
      gesture.current = {
        mode: 'create',
        start: p,
        screen,
        camera,
        base: scene,
        ids: [el.id],
        element: el,
        points: [],
        next: { ...scene, elements: [...scene.elements, el] },
        moved: false,
      };
      setPreview(gesture.current.next);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: ReactPointerEvent<SVGSVGElement>) {
    const screen = local(e);
    const p = screenToWorld(screen, camera);
    setPointer(from ? p : null);
    const g = gesture.current;
    if (!g) return;
    g.moved = g.moved || Math.hypot(screen.x - g.screen.x, screen.y - g.screen.y) > 3;
    const dx = p.x - g.start.x,
      dy = p.y - g.start.y;
    if (g.mode === 'pan') {
      setCamera({
        ...g.camera,
        x: g.camera.x + screen.x - g.screen.x,
        y: g.camera.y + screen.y - g.screen.y,
      });
      return;
    }
    if (g.mode === 'move') g.next = moveSelection(g.base, g.ids, dx, dy);
    if (g.mode === 'resize')
      g.next = {
        ...g.base,
        elements: g.base.elements.map((el) => {
          if (!g.ids.includes(el.id)) return el;
          const width = Math.max(20, el.width + dx);
          let height = Math.max(20, el.height + dy);
          if (el.kind === 'image' && !e.shiftKey) height = (width * el.height) / el.width;
          return {
            ...el,
            width,
            height,
            ...(el.kind === 'stroke'
              ? {
                  points: el.points.map(([x, y, pressure]): [number, number, number] => [
                    (x * width) / el.width,
                    (y * height) / el.height,
                    pressure,
                  ]),
                }
              : {}),
          };
        }),
      };
    if (g.mode === 'create' && g.element) {
      const el = g.element;
      g.next = {
        ...g.base,
        elements: [
          ...g.base.elements,
          {
            ...el,
            x: g.moved ? Math.min(g.start.x, p.x) : el.x,
            y: g.moved ? Math.min(g.start.y, p.y) : el.y,
            width: g.moved ? Math.max(30, Math.abs(dx)) : el.width,
            height: g.moved ? Math.max(30, Math.abs(dy)) : el.height,
          },
        ],
      };
    }
    if (g.mode === 'draw') {
      const last = g.points[g.points.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 1 / camera.zoom) g.points.push(p);
      if (g.points.length > 100000) {
        g.points.pop();
        onMessage('This stroke has reached the point limit. Start a new one.');
        return;
      }
      const el = makeStroke(g.points, g.element?.id);
      g.element = el;
      g.next = { ...g.base, elements: [...g.base.elements, el] };
    }
    if (g.mode === 'marquee') {
      setMarquee({
        x: Math.min(p.x, g.start.x),
        y: Math.min(p.y, g.start.y),
        width: Math.abs(dx),
        height: Math.abs(dy),
      });
      return;
    }
    setPreview(g.next);
  }
  function up(e: ReactPointerEvent<SVGSVGElement>) {
    const g = gesture.current;
    if (!g) return;
    gesture.current = null;
    if (g.mode === 'marquee') {
      const p = screenToWorld(local(e), camera);
      const x = Math.min(p.x, g.start.x),
        y = Math.min(p.y, g.start.y);
      const w = Math.abs(p.x - g.start.x),
        h = Math.abs(p.y - g.start.y);
      setSelected([
        ...new Set([
          ...g.ids,
          ...scene.elements
            .filter(
              (el) =>
                el.x >= x && el.y >= y && el.x + el.width <= x + w && el.y + el.height <= y + h,
            )
            .map((el) => el.id),
        ]),
      ]);
    } else if (g.mode !== 'pan' && (g.moved || g.mode === 'create')) {
      commit(g.next);
      if (g.mode === 'create') {
        setSelected(g.ids);
        setTool('select');
        if (g.element?.kind === 'note') setNoteEditor({ id: g.element.id, selectText: true });
      }
    } else if (
      g.mode === 'move' &&
      !g.moved &&
      !e.shiftKey &&
      g.ids.length === 1 &&
      scene.elements.some((element) => element.id === g.ids[0] && element.kind === 'note')
    ) {
      setNoteEditor({ id: g.ids[0], selectText: false });
    }
    setPreview(null);
    setMarquee(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
  }
  const cancel = () => {
    gesture.current = null;
    keyboardStroke.current = null;
    setPreview(null);
    setMarquee(null);
    setFrom(null);
    space.current = false;
  };
  const zoom = (factor: number) =>
    setCamera((c) => {
      const z = Math.max(0.1, Math.min(4, c.zoom * factor));
      return {
        x: size.width / 2 - ((size.width / 2 - c.x) * z) / c.zoom,
        y: size.height / 2 - ((size.height / 2 - c.y) * z) / c.zoom,
        zoom: z,
      };
    });
  return (
    <div className="canvas-wrap">
      <svg
        ref={svg}
        className={`canvas-surface tool-${tool}`}
        role="application"
        aria-label="Visual canvas. Use the element list and properties for keyboard editing."
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onDoubleClick={() => {
          if (tool === 'select' && selected.length === 1) editSelected();
        }}
        onKeyDown={(e) => {
          delete e.currentTarget.dataset.pointerFocus;
          if (tool === 'hand' && e.key.startsWith('Arrow')) {
            e.preventDefault();
            e.stopPropagation();
            const n = e.shiftKey ? 100 : 30;
            setCamera((c) => ({
              ...c,
              x: c.x + (e.key === 'ArrowLeft' ? n : e.key === 'ArrowRight' ? -n : 0),
              y: c.y + (e.key === 'ArrowUp' ? n : e.key === 'ArrowDown' ? -n : 0),
            }));
            return;
          }
          if (tool === 'pen' && !readOnly && (e.key === 'Enter' || e.key.startsWith('Arrow'))) {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === 'Enter') {
              const stroke = keyboardStroke.current;
              if (stroke) {
                commit({
                  ...scene,
                  elements: [...scene.elements, makeStroke(stroke.points, stroke.id)],
                });
                keyboardStroke.current = null;
                setPreview(null);
              } else {
                keyboardStroke.current = {
                  id: crypto.randomUUID(),
                  points: [screenToWorld({ x: size.width / 2, y: size.height / 2 }, camera)],
                };
                onMessage('Arrow keys draw. Enter finishes; Escape cancels.');
              }
            } else {
              const stroke = keyboardStroke.current;
              if (!stroke) return;
              if (stroke.points.length >= 100000) return;
              const previous = stroke.points[stroke.points.length - 1];
              const n = e.shiftKey ? 10 : 1;
              stroke.points.push({
                x: previous.x + (e.key === 'ArrowLeft' ? -n : e.key === 'ArrowRight' ? n : 0),
                y: previous.y + (e.key === 'ArrowUp' ? -n : e.key === 'ArrowDown' ? n : 0),
              });
              setPreview({
                ...scene,
                elements: [...scene.elements, makeStroke(stroke.points, stroke.id)],
              });
            }
            return;
          }
          if (e.key === ' ') {
            e.preventDefault();
            space.current = true;
          }
          if (e.key === 'Escape') {
            cancel();
            setTool('select');
          }
          if (e.key === 'Enter') editSelected();
        }}
        onKeyUp={(e) => {
          if (e.key === ' ') space.current = false;
        }}
        onBlur={(e) => {
          delete e.currentTarget.dataset.pointerFocus;
          space.current = false;
        }}
      >
        <defs>
          <pattern
            id="canvas-dots"
            x={camera.x % (24 * camera.zoom)}
            y={camera.y % (24 * camera.zoom)}
            width={24 * camera.zoom}
            height={24 * camera.zoom}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={1} cy={1} r={0.8} fill="#d8dce6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#canvas-dots)" />
        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.zoom})`}>
          <SceneArtwork scene={shown} assetUrls={assetUrls} appearance={resolved} />
          <SceneHitAreas scene={shown} selected={selected} readOnly={readOnly} zoom={camera.zoom} />
          {editingNote && (
            <InlineNoteEditor
              key={editingNote.id}
              note={editingNote}
              selectText={noteEditor?.selectText ?? false}
              onChange={(text) => onNoteTextChange(editingNote.id, text)}
              onFinish={finishNote}
            />
          )}
          {marquee && (
            <rect
              {...marquee}
              fill="#5d60cf"
              fillOpacity={0.08}
              stroke="#5d60cf"
              strokeWidth={1 / camera.zoom}
            />
          )}
          {from && pointer && (
            <path
              d={(() => {
                const el = scene.elements.find((el) => el.id === from);
                return el
                  ? `M${el.x + el.width},${el.y + el.height / 2} L${pointer.x},${pointer.y}`
                  : '';
              })()}
              fill="none"
              stroke="#5d60cf"
              strokeWidth={2}
              strokeDasharray="5 5"
              pointerEvents="none"
            />
          )}
        </g>
      </svg>
      {!shown.elements.length && (
        <div className="canvas-empty">
          <MousePointer2 size={24} />
          <h2>A little space for a big idea.</h2>
          <p>
            Choose a tool, then click anywhere to begin.
            <br />
            Or add an element from the panel.
          </p>
        </div>
      )}
      <div className="canvas-hint">
        {from
          ? 'Choose a destination · Esc to cancel'
          : tool === 'pen'
            ? 'Draw freely. Every stroke is one undo step.'
            : tool === 'connector'
              ? 'Click a source, then a destination.'
              : 'Space + drag to pan · Ctrl / ⌘ + scroll to zoom'}
      </div>
      <div className="zoom-controls">
        <button aria-label="Zoom out" onClick={() => zoom(0.8)}>
          <Minus size={16} />
        </button>
        <span>{Math.round(camera.zoom * 100)}%</span>
        <button aria-label="Zoom in" onClick={() => zoom(1.25)}>
          <Plus size={16} />
        </button>
        <i />
        <button
          aria-label="Fit board"
          onClick={() => setCamera(fitCamera(scene, size.width, size.height))}
        >
          <Maximize size={16} />
        </button>
      </div>
    </div>
  );
}
