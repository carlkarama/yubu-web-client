import { useRef } from 'react';
import {
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignStartVertical,
  AlignHorizontalSpaceAround,
  Group,
  Ungroup,
  Copy,
  Trash2,
  Plus,
  Shapes,
} from 'lucide-react';
import { isNativeSymbol, shapeNames } from '../../documents/domain/document';
import type { Scene, BoardElement, Style } from '../../documents/domain/document';
import {
  alignSelection,
  duplicateSelection,
  groupSelection,
  labelOf,
  makeConnector,
  makeElement,
  removeSelection,
  ungroupSelection,
  wrapText,
  moveSelection,
} from '../sceneCommands';
type Props = {
  scene: Scene;
  selected: string[];
  setSelected: (ids: string[]) => void;
  commit: (scene: Scene, group?: string | null) => void;
  readOnly: boolean;
  endTyping: () => void;
  onMessage: (value: string) => void;
  focusTextRef: React.RefObject<HTMLTextAreaElement | null>;
};
export function PropertiesPanel({
  scene,
  selected,
  setSelected,
  commit,
  readOnly,
  endTyping,
  onMessage,
  focusTextRef,
}: Props) {
  const source = useRef<HTMLSelectElement>(null),
    target = useRef<HTMLSelectElement>(null),
    type = useRef<HTMLSelectElement>(null);
  const elements = scene.elements.filter((e) => selected.includes(e.id));
  const el = elements[0];
  const connector = scene.connectors.find((c) => selected.includes(c.id));
  const editable = scene.elements.filter((e) => e.kind !== 'frame' && e.kind !== 'stroke');
  const apply = (fn: () => Scene) => {
    try {
      commit(fn());
    } catch (e) {
      onMessage(e instanceof Error ? e.message : 'Could not edit');
    }
  };
  const update = (fn: (el: BoardElement) => BoardElement, group: string | null = null) =>
    commit(
      { ...scene, elements: scene.elements.map((e) => (selected.includes(e.id) ? fn(e) : e)) },
      group,
    );
  const style = (patch: Partial<Style>) => {
    commit({
      ...scene,
      elements: scene.elements.map((e) =>
        selected.includes(e.id) && 'style' in e ? { ...e, style: { ...e.style, ...patch } } : e,
      ),
      connectors: scene.connectors.map((c) =>
        selected.includes(c.id) ? { ...c, style: { ...c.style, ...patch } } : c,
      ),
    });
  };
  const styles = elements.flatMap((e) => ('style' in e ? [e.style] : []));
  if (connector) styles.push(connector.style);
  const mixed = (field: keyof Style) =>
    styles.length > 1 && styles.some((s) => s[field] !== styles[0][field]);
  const s = styles[0];
  const duplicate = () => {
    const next = duplicateSelection(scene, selected);
    commit(next.scene);
    setSelected(next.ids);
  };
  const isOutline =
    el?.kind === 'shape' &&
    (isNativeSymbol(el.shape) || ['line', 'bracket', 'dashed-rectangle'].includes(el.shape));
  const styleFields: ('fill' | 'stroke' | 'textColor')[] = isOutline
    ? ['stroke', 'textColor']
    : ['fill', 'stroke', 'textColor'];
  const editText = (text: string) =>
    update(
      (e) => {
        if (e.kind === 'frame') return { ...e, title: text };
        if (e.kind === 'image') return { ...e, altText: text };
        if (e.kind === 'stroke') return e;
        return {
          ...e,
          text,
          height: Math.max(
            e.height,
            wrapText(
              text,
              e.kind === 'shape' && e.shape === 'ai-chip' ? e.width * 0.6 : e.width,
              e.style.fontSize,
            ).length *
              e.style.fontSize *
              1.4 *
              (e.kind === 'shape' && e.shape === 'ai-chip' ? 1.7 : 1) +
              24,
          ),
        };
      },
      `text:${selected.join(',')}`,
    );
  return (
    <aside className="properties-panel" aria-label="Element properties">
      <header>
        <span>DESIGN PANEL</span>
        <Shapes size={16} />
      </header>
      <section className="properties-section">
        <div className="section-heading">
          <h3>
            {selected.length
              ? selected.length > 1
                ? `${selected.length} selected`
                : el
                  ? el.kind === 'shape'
                    ? el.shape
                    : el.kind
                  : 'Connector'
              : 'Make it your own'}
          </h3>
          <ChevronDown size={14} />
        </div>
        {!selected.length && (
          <p className="muted">Select something on the canvas to edit its details.</p>
        )}
        <fieldset disabled={readOnly}>
          {el && elements.length === 1 && el.kind !== 'stroke' && (
            <label>
              {el.kind === 'image'
                ? 'Image description'
                : el.kind === 'frame'
                  ? 'Group title'
                  : 'Text'}
              <textarea
                ref={focusTextRef}
                aria-label="Element text"
                value={el.kind === 'shape' ? el.text : labelOf(el)}
                onChange={(e) => editText(e.target.value)}
                onBlur={endTyping}
                rows={3}
              />
            </label>
          )}
          {connector && (
            <>
              <label>
                Connector label
                <input
                  value={connector.label}
                  onChange={(e) =>
                    commit(
                      {
                        ...scene,
                        connectors: scene.connectors.map((c) =>
                          c.id === connector.id ? { ...c, label: e.target.value } : c,
                        ),
                      },
                      `connector:${connector.id}`,
                    )
                  }
                  onBlur={endTyping}
                />
              </label>
              <label>
                Route
                <select
                  value={connector.route}
                  onChange={(e) =>
                    commit({
                      ...scene,
                      connectors: scene.connectors.map((c) =>
                        c.id === connector.id
                          ? { ...c, route: e.target.value === 'straight' ? 'straight' : 'elbow' }
                          : c,
                      ),
                    })
                  }
                >
                  <option value="elbow">Elbow</option>
                  <option value="straight">Straight</option>
                </select>
              </label>
              <label>
                Arrow ends
                <select
                  value={connector.arrowEnd}
                  onChange={(e) =>
                    commit({
                      ...scene,
                      connectors: scene.connectors.map((c) =>
                        c.id === connector.id
                          ? {
                              ...c,
                              arrowEnd:
                                e.target.value === 'both'
                                  ? 'both'
                                  : e.target.value === 'none'
                                    ? 'none'
                                    : 'target',
                            }
                          : c,
                      ),
                    })
                  }
                >
                  <option value="target">End</option>
                  <option value="both">Both</option>
                  <option value="none">None</option>
                </select>
              </label>
            </>
          )}
          {el && elements.length === 1 && (
            <div className="property-grid">
              {(['x', 'y', 'width', 'height'] as const).map((key) => (
                <label key={key}>
                  {key === 'width' ? 'W' : key === 'height' ? 'H' : key.toUpperCase()}
                  <input
                    aria-label={`Element ${key}`}
                    type="number"
                    value={Math.round(el[key] * 100) / 100}
                    min={key === 'width' || key === 'height' ? 1 : undefined}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (el.kind === 'frame' && (key === 'x' || key === 'y')) {
                        commit(
                          moveSelection(
                            scene,
                            [el.id],
                            key === 'x' ? n - el.x : 0,
                            key === 'y' ? n - el.y : 0,
                          ),
                        );
                        return;
                      }
                      update((item) => ({
                        ...item,
                        [key]: n,
                        ...(item.kind === 'stroke' && (key === 'width' || key === 'height')
                          ? {
                              points: item.points.map(([x, y, p]): [number, number, number] => [
                                key === 'width' ? (x * n) / item.width : x,
                                key === 'height' ? (y * n) / item.height : y,
                                p,
                              ]),
                            }
                          : {}),
                      }));
                    }}
                  />
                </label>
              ))}
            </div>
          )}
          {el && elements.length === 1 && el.kind !== 'frame' && (
            <label>
              Rotation
              <input
                type="number"
                min={0}
                max={359}
                value={el.rotation}
                onChange={(e) => update((item) => ({ ...item, rotation: Number(e.target.value) }))}
              />
            </label>
          )}
          {s && (
            <>
              <div className="color-fields">
                {styleFields.map((field) => (
                  <label key={field}>
                    {field === 'textColor' ? 'Text' : field === 'stroke' ? 'Border' : 'Fill'}
                    {mixed(field) ? <span className="mixed-value">Mixed</span> : null}
                    <input
                      type="color"
                      aria-label={
                        field === 'textColor'
                          ? 'Text color'
                          : field === 'stroke'
                            ? 'Border color'
                            : 'Fill color'
                      }
                      value={s[field]}
                      onChange={(e) => style({ [field]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
              <div className="property-grid">
                <label>
                  Font size {mixed('fontSize') ? '(mixed)' : ''}
                  <input
                    aria-label="Font size"
                    type="number"
                    min={8}
                    max={96}
                    value={s.fontSize}
                    onChange={(e) => style({ fontSize: Number(e.target.value) })}
                  />
                </label>
                <label>
                  Border width
                  <input
                    type="number"
                    min={0}
                    max={16}
                    step={0.5}
                    value={s.strokeWidth}
                    onChange={(e) => style({ strokeWidth: Number(e.target.value) })}
                  />
                </label>
              </div>
              <label>
                Opacity
                <input
                  type="range"
                  aria-label="Opacity"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s.opacity}
                  onChange={(e) => style({ opacity: Number(e.target.value) })}
                />
              </label>
            </>
          )}
          {selected.length > 0 && (
            <>
              <div className="action-grid">
                <button
                  title="Align left"
                  aria-label="Align left"
                  onClick={() => apply(() => alignSelection(scene, selected, 'left'))}
                >
                  <AlignLeft size={17} />
                </button>
                <button
                  title="Align center"
                  aria-label="Align center"
                  onClick={() => apply(() => alignSelection(scene, selected, 'center'))}
                >
                  <AlignCenter size={17} />
                </button>
                <button
                  title="Align top"
                  aria-label="Align top"
                  onClick={() => apply(() => alignSelection(scene, selected, 'top'))}
                >
                  <AlignStartVertical size={17} />
                </button>
                <button
                  title="Distribute horizontally"
                  aria-label="Distribute horizontally"
                  onClick={() => apply(() => alignSelection(scene, selected, 'distribute'))}
                >
                  <AlignHorizontalSpaceAround size={17} />
                </button>
              </div>
              <div className="action-grid">
                <button
                  aria-label="Group selection"
                  title="Group"
                  onClick={() => apply(() => groupSelection(scene, selected))}
                >
                  <Group size={17} />
                </button>
                <button
                  aria-label="Ungroup selection"
                  title="Ungroup"
                  onClick={() => apply(() => ungroupSelection(scene, selected))}
                >
                  <Ungroup size={17} />
                </button>
                <button aria-label="Duplicate selection" title="Duplicate" onClick={duplicate}>
                  <Copy size={17} />
                </button>
                <button
                  aria-label="Delete selection"
                  title="Delete"
                  onClick={() => {
                    commit(removeSelection(scene, selected));
                    setSelected([]);
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </>
          )}
        </fieldset>
      </section>
      <section className="properties-section">
        <h3>Add to canvas</h3>
        <fieldset disabled={readOnly}>
          <div className="inline-fields">
            <select ref={type} aria-label="Element type">
              <option value="rectangle">Rectangle</option>
              <option value="ellipse">Ellipse</option>
              <option value="diamond">Diamond</option>
              <option value="person">Person</option>
              <option value="ai-chip">AI chip</option>
              <option value="bank">Bank</option>
              <option value="umbrella">Umbrella</option>
              <option value="dollar-sign">Dollar sign</option>
              <option value="dollar-coin">Dollar coin</option>
              <option value="government-building">Government building</option>
              <option value="line">Line</option>
              <option value="bracket">Bracket</option>
              <option value="dashed-rectangle">Dashed rectangle</option>
              <option value="note">Sticky note</option>
              <option value="text">Text</option>
            </select>
            <button
              className="icon-button bordered"
              aria-label="Add element"
              onClick={() => {
                const value = type.current?.value;
                const kind =
                  value === 'note' || value === 'text'
                    ? value
                    : (shapeNames.find((name) => name === value) ?? 'rectangle');
                const el = makeElement(
                  kind,
                  180 + (scene.elements.length % 5) * 30,
                  140 + (scene.elements.length % 5) * 30,
                );
                commit({ ...scene, elements: [...scene.elements, el] });
                setSelected([el.id]);
              }}
            >
              <Plus size={18} />
            </button>
          </div>
          <details>
            <summary>Connect with keyboard</summary>
            <label>
              Source
              <select ref={source} aria-label="Connector source">
                {editable.map((e) => (
                  <option key={e.id} value={e.id}>
                    {labelOf(e).slice(0, 25) || e.kind}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Destination
              <select ref={target} aria-label="Connector destination">
                {editable.map((e) => (
                  <option key={e.id} value={e.id}>
                    {labelOf(e).slice(0, 25) || e.kind}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="button secondary full"
              disabled={editable.length < 2}
              onClick={() => {
                const a = source.current?.value,
                  b = target.current?.value;
                if (a && b)
                  commit({ ...scene, connectors: [...scene.connectors, makeConnector(a, b)] });
              }}
            >
              Connect elements
            </button>
          </details>
        </fieldset>
      </section>
      <section className="properties-section elements-section">
        <div className="section-heading">
          <h3>
            Elements <span>{scene.elements.length + scene.connectors.length}</span>
          </h3>
          <button
            className="text-button"
            onClick={() => setSelected([...scene.elements, ...scene.connectors].map((e) => e.id))}
          >
            Select all
          </button>
        </div>
        <div className="element-list" role="list" aria-label="Canvas elements">
          {scene.elements.map((e) => (
            <div role="listitem" key={e.id}>
              <button
                className={selected.includes(e.id) ? 'selected' : ''}
                aria-pressed={selected.includes(e.id)}
                onClick={(event) =>
                  setSelected(
                    event.shiftKey
                      ? selected.includes(e.id)
                        ? selected.filter((id) => id !== e.id)
                        : [...selected, e.id]
                      : [e.id],
                  )
                }
              >
                <span className={`element-dot kind-${e.kind}`} />
                <span>{labelOf(e).slice(0, 50) || e.kind}</span>
                <small>{e.kind}</small>
              </button>
            </div>
          ))}
          {scene.connectors.map((c) => (
            <div role="listitem" key={c.id}>
              <button
                className={selected.includes(c.id) ? 'selected' : ''}
                onClick={() => setSelected([c.id])}
              >
                <span>↗</span>
                <span>{c.label || 'Connector'}</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
