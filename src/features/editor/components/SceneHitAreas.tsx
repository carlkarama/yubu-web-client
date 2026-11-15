import { memo, useMemo } from 'react';
import type { Scene, BoardElement, Connector } from '../../documents/domain/document';
import { connectorPath } from '../sceneCommands';
export const SceneHitAreas = memo(function SceneHitAreas({
  scene,
  selected,
  readOnly,
  zoom,
}: {
  scene: Scene;
  selected: string[];
  readOnly: boolean;
  zoom: number;
}) {
  const byId = useMemo(() => new Map(scene.elements.map((e) => [e.id, e])), [scene.elements]);
  const selectedIds = useMemo(() => new Set(selected), [selected]);
  const ordered = useMemo(
    () =>
      [...scene.elements].sort(
        (a, b) =>
          (a.kind === 'frame' ? -1 : 0) - (b.kind === 'frame' ? -1 : 0) ||
          a.zIndex - b.zIndex ||
          a.id.localeCompare(b.id),
      ),
    [scene.elements],
  );
  return (
    <>
      {scene.connectors.map((c) => (
        <ConnectorHit
          key={c.id}
          connector={c}
          source={byId.get(c.sourceId)}
          target={byId.get(c.targetId)}
          selected={selectedIds.has(c.id)}
          zoom={zoom}
        />
      ))}
      {ordered.map((el) => (
        <ElementHit
          key={el.id}
          element={el}
          selected={selectedIds.has(el.id)}
          readOnly={readOnly}
          zoom={zoom}
        />
      ))}
    </>
  );
});
const ConnectorHit = memo(function ConnectorHit({
  connector: c,
  source,
  target,
  selected,
  zoom,
}: {
  connector: Connector;
  source: BoardElement | undefined;
  target: BoardElement | undefined;
  selected: boolean;
  zoom: number;
}) {
  if (!source || !target) return null;
  return (
    <path
      d={connectorPath(c, { elements: [source, target], connectors: [] })}
      fill="none"
      stroke={selected ? '#5d60cf' : 'transparent'}
      strokeWidth={selected ? 3 : 14 / zoom}
      pointerEvents="stroke"
      data-element={c.id}
    />
  );
});
const ElementHit = memo(function ElementHit({
  element: el,
  selected,
  readOnly,
  zoom,
}: {
  element: BoardElement;
  selected: boolean;
  readOnly: boolean;
  zoom: number;
}) {
  return (
    <g
      transform={`translate(${el.x} ${el.y}) rotate(${el.rotation} ${el.width / 2} ${el.height / 2})`}
    >
      <rect
        data-element={el.id}
        width={el.width}
        height={el.height}
        fill="transparent"
        pointerEvents="all"
      />
      {selected && (
        <>
          <rect
            x={-3 / zoom}
            y={-3 / zoom}
            width={el.width + 6 / zoom}
            height={el.height + 6 / zoom}
            fill="none"
            stroke="#5d60cf"
            strokeWidth={1.5 / zoom}
            pointerEvents="none"
          />
          {!readOnly && el.kind !== 'frame' && (
            <rect
              data-element={el.id}
              data-resize="true"
              x={el.width - 5 / zoom}
              y={el.height - 5 / zoom}
              width={10 / zoom}
              height={10 / zoom}
              fill="white"
              stroke="#5d60cf"
              strokeWidth={1.5 / zoom}
              style={{ cursor: 'nwse-resize' }}
            />
          )}
        </>
      )}
    </g>
  );
});
