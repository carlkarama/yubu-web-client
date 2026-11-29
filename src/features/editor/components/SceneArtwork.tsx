import { memo, useMemo } from 'react';
import { isNativeSymbol } from '../../documents/domain/document';
import type { Scene, BoardElement, Connector } from '../../documents/domain/document';
import type { Appearance } from '../../appearance/appearance';
import { NativeSymbolArtwork } from './NativeSymbolArtwork';
import { displayStyle, displayTextColor } from '../sceneAppearance';
import { connectorPath, connectorPoints, wrapText } from '../sceneCommands';

export const ElementArtwork = memo(function ElementArtwork({
  element: e,
  assetUrls,
  appearance = 'light',
}: {
  element: BoardElement;
  assetUrls: Record<string, string>;
  appearance?: Appearance;
}) {
  const transform = `translate(${e.x} ${e.y}) rotate(${e.rotation} ${e.width / 2} ${e.height / 2})`;
  if (e.kind === 'image')
    return (
      <g transform={transform}>
        <image
          href={assetUrls[e.assetId]}
          width={e.width}
          height={e.height}
          preserveAspectRatio="none"
        >
          <title>{e.altText}</title>
        </image>
      </g>
    );
  const s = displayStyle(
    e.style,
    appearance,
    e.kind === 'text' ||
      e.kind === 'stroke' ||
      e.kind === 'frame' ||
      (e.kind === 'shape' &&
        (isNativeSymbol(e.shape) ||
          ['line', 'bracket', 'dashed-rectangle', 'vertical-line', 'quadrant-grid'].includes(
            e.shape,
          ))),
  );
  const shapeProps = { fill: s.fill, stroke: s.stroke, strokeWidth: s.strokeWidth };
  if (e.kind === 'stroke')
    return (
      <g transform={transform} opacity={s.opacity}>
        <path
          d={e.points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ')}
          fill="none"
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  if (e.kind === 'shape' && isNativeSymbol(e.shape))
    return (
      <g transform={transform} opacity={s.opacity}>
        <NativeSymbolArtwork element={e} style={s} />
      </g>
    );
  const text = e.kind === 'frame' ? e.title : e.text;
  const textWidth =
    e.kind === 'shape' && e.shape === 'diamond'
      ? e.width * 0.5
      : e.kind === 'shape' && e.shape === 'ellipse'
        ? e.width * 0.72
        : e.width;
  const textX = 14 + (e.width - textWidth) / 2;
  const lines = wrapText(text, textWidth, s.fontSize);
  const textY =
    e.kind === 'shape'
      ? Math.max(s.fontSize + 8, (e.height - lines.length * s.fontSize * 1.4) / 2 + s.fontSize)
      : s.fontSize + 6;
  return (
    <g transform={transform} opacity={s.opacity}>
      {e.kind === 'frame' ? (
        <rect
          width={e.width}
          height={e.height}
          rx={12}
          {...shapeProps}
          fillOpacity={0.35}
          strokeDasharray="6 5"
        />
      ) : e.kind === 'text' ? null : e.kind === 'shape' && e.shape === 'slider' ? (
        <>
          <rect
            x={0}
            y={e.height * 0.4}
            width={e.width}
            height={e.height * 0.2}
            rx={e.height * 0.1}
            fill={s.stroke}
          />
          <circle
            cx={e.width / 2}
            cy={e.height / 2}
            r={Math.min(e.width / 2, e.height * 0.32)}
            fill={s.fill}
          />
        </>
      ) : e.kind === 'shape' && e.shape === 'quadrant-grid' ? (
        <path
          d={`M0 0H${e.width}V${e.height}H0Z M${e.width / 2} 0V${e.height} M0 ${e.height / 2}H${e.width}`}
          fill="none"
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
        />
      ) : e.kind === 'shape' && e.shape === 'vertical-line' ? (
        <line
          x1={e.width / 2}
          y1={0}
          x2={e.width / 2}
          y2={e.height}
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
        />
      ) : e.kind === 'shape' && e.shape === 'line' ? (
        <line
          x1={0}
          y1={e.height / 2}
          x2={e.width}
          y2={e.height / 2}
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
        />
      ) : e.kind === 'shape' && e.shape === 'bracket' ? (
        <path
          d={`M0 0V${e.height * 0.5}H${e.width}V0`}
          fill="none"
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
        />
      ) : e.kind === 'shape' && e.shape === 'dashed-rectangle' ? (
        <rect
          width={e.width}
          height={e.height}
          fill="none"
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
          strokeDasharray="8 6"
        />
      ) : e.kind === 'shape' && e.shape === 'ellipse' ? (
        <ellipse
          cx={e.width / 2}
          cy={e.height / 2}
          rx={e.width / 2}
          ry={e.height / 2}
          {...shapeProps}
        />
      ) : e.kind === 'shape' && e.shape === 'diamond' ? (
        <polygon
          points={`${e.width / 2},0 ${e.width},${e.height / 2} ${e.width / 2},${e.height} 0,${e.height / 2}`}
          {...shapeProps}
        />
      ) : (
        <rect
          width={e.width}
          height={e.height}
          rx={
            e.kind === 'note'
              ? 2
              : e.kind === 'shape' && e.shape === 'pill'
                ? Math.min(e.width, e.height) / 2
                : 8
          }
          {...shapeProps}
        />
      )}
      {e.kind === 'note' && (
        <path d={`M${e.width - 20},${e.height} l20,-20 v20 Z`} fill="#000000" opacity="0.06" />
      )}
      <text
        fill={s.textColor}
        fontFamily="Inter, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"
        fontSize={e.kind === 'frame' ? 12 : s.fontSize}
        fontWeight={e.kind === 'frame' ? 600 : 400}
      >
        {lines.map((line, i) => (
          <tspan key={i} x={textX} y={e.kind === 'frame' ? -10 : textY + i * s.fontSize * 1.4}>
            {line || ' '}
          </tspan>
        ))}
      </text>
    </g>
  );
});
export const SceneArtwork = memo(function SceneArtwork({
  scene,
  assetUrls,
  appearance = 'light',
}: {
  scene: Scene;
  assetUrls: Record<string, string>;
  appearance?: Appearance;
}) {
  const byId = useMemo(() => new Map(scene.elements.map((e) => [e.id, e])), [scene.elements]);
  const ordered = [...scene.elements].sort(
    (a, b) =>
      (a.kind === 'frame' ? -1 : 0) - (b.kind === 'frame' ? -1 : 0) ||
      a.zIndex - b.zIndex ||
      a.id.localeCompare(b.id),
  );
  return (
    <>
      {ordered
        .filter((e) => e.kind === 'frame')
        .map((e) => (
          <ElementArtwork key={e.id} element={e} assetUrls={assetUrls} appearance={appearance} />
        ))}
      {scene.connectors.map((c) => (
        <ConnectorArtwork
          key={c.id}
          connector={c}
          appearance={appearance}
          source={byId.get(c.sourceId)}
          target={byId.get(c.targetId)}
        />
      ))}
      {ordered
        .filter((e) => e.kind !== 'frame')
        .map((e) => (
          <ElementArtwork key={e.id} element={e} assetUrls={assetUrls} appearance={appearance} />
        ))}
    </>
  );
});

const ConnectorArtwork = memo(function ConnectorArtwork({
  connector: c,
  source,
  target,
  appearance = 'light',
}: {
  connector: Connector;
  source: BoardElement | undefined;
  target: BoardElement | undefined;
  appearance?: Appearance;
}) {
  if (!source || !target) return null;
  const scene: Scene = { elements: [source, target], connectors: [] };
  const p = connectorPoints(c, scene);
  return (
    <g key={c.id} opacity={c.style.opacity}>
      <defs>
        <marker
          id={`end-${c.id}`}
          viewBox="0 0 10 10"
          refX={9}
          refY={5}
          markerWidth={7}
          markerHeight={7}
          orient="auto-start-reverse"
        >
          <path d="M0,0 L10,5 L0,10" fill={c.style.stroke} />
        </marker>
      </defs>
      <path
        d={connectorPath(c, scene)}
        fill="none"
        stroke={c.style.stroke}
        strokeWidth={c.style.strokeWidth}
        markerEnd={c.arrowEnd !== 'none' ? `url(#end-${c.id})` : undefined}
        markerStart={c.arrowEnd === 'both' ? `url(#end-${c.id})` : undefined}
      />
      {p && c.label && (
        <text
          x={(p.a.x + p.b.x) / 2}
          y={(p.a.y + p.b.y) / 2 - 8}
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontSize={c.style.fontSize}
          fill={displayTextColor(c.style.textColor, appearance)}
          stroke="white"
          strokeWidth={5}
          paintOrder="stroke"
        >
          {c.label}
        </text>
      )}
    </g>
  );
});
