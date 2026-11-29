import type { BoardElement, Style } from '../../documents/domain/document';
import { wrapText } from '../sceneCommands';
import { ReferenceSymbolArtwork } from './ReferenceSymbolArtwork';
type NativeShape = Extract<BoardElement, { kind: 'shape' }>;
export function NativeSymbolArtwork({
  element: e,
  style: s,
}: {
  element: NativeShape;
  style: Style;
}) {
  const { width: w, height: h } = e;
  if (e.shape === 'ai-chip') {
    const lines = wrapText(e.text || 'AI', w * 0.6 + 28, s.fontSize);
    return (
      <>
        <rect
          x={w * 0.18}
          y={h * 0.18}
          width={w * 0.64}
          height={h * 0.64}
          rx={Math.min(w, h) * 0.06}
          fill="none"
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
        />
        {[0.28, 0.43, 0.57, 0.72].map((p) => (
          <g key={p} stroke={s.stroke} strokeWidth={s.strokeWidth}>
            <path
              d={`M${w * p} ${h * 0.08}V${h * 0.18} M${w * p} ${h * 0.82}V${h * 0.92} M${w * 0.08} ${h * p}H${w * 0.18} M${w * 0.82} ${h * p}H${w * 0.92}`}
            />
          </g>
        ))}
        <text
          x={w / 2}
          fill={s.textColor}
          fontFamily="Inter, sans-serif"
          fontSize={s.fontSize}
          textAnchor="middle"
        >
          {lines.map((line, i) => (
            <tspan
              x={w / 2}
              y={h / 2 - lines.length * s.fontSize * 0.7 + s.fontSize + i * s.fontSize * 1.4}
              key={i}
            >
              {line}
            </tspan>
          ))}
        </text>
      </>
    );
  }
  const lines = e.text ? wrapText(e.text, w, s.fontSize) : [];
  const labelHeight = lines.length * s.fontSize * 1.4;
  const side = Math.max(1, Math.min(w, h - labelHeight));
  return (
    <>
      <svg
        x={(w - side) / 2}
        y={0}
        width={side}
        height={side}
        viewBox="0 0 100 100"
        fill="none"
        stroke={s.stroke}
        strokeWidth={(s.strokeWidth * 100) / side}
      >
        <g strokeLinecap="round" strokeLinejoin="round">
          {e.shape === 'bank' ? (
            <>
              <path d="M10 32 L50 10 L90 32 Z M16 87 H84 M10 94 H90 M23 42 V77 M41 42 V77 M59 42 V77 M77 42 V77" />
            </>
          ) : e.shape === 'government-building' ? (
            <path d="M50 6 V16 M29 36 A21 20 0 0 1 71 36 M23 36 H77 V46 H23 Z M12 46 H88 M18 46 V84 M34 46 V84 M50 46 V84 M66 46 V84 M82 46 V84 M9 86 H91 M5 94 H95" />
          ) : e.shape === 'umbrella' ? (
            <path d="M10 53 A40 40 0 0 1 90 53 Z M50 53 V80 C50 97 32 97 32 83" />
          ) : e.shape === 'dollar-sign' || e.shape === 'dollar-coin' ? (
            <>
              {e.shape === 'dollar-coin' && <circle cx="50" cy="50" r="43" />}
              <path d="M65 33 C60 22 34 24 34 39 C34 53 66 47 66 62 C66 77 40 80 33 67 M50 18 V83" />
            </>
          ) : e.shape === 'person' ? (
            <>
              <circle cx="50" cy="28" r="15" />
              <path d="M17 90 C17 57 83 57 83 90 Z" />
            </>
          ) : (
            <ReferenceSymbolArtwork shape={e.shape} />
          )}
        </g>
      </svg>
      <text
        fill={s.textColor}
        fontFamily="Inter, sans-serif"
        fontSize={s.fontSize}
        textAnchor="middle"
      >
        {lines.map((line, i) => (
          <tspan x={w / 2} y={h - labelHeight + s.fontSize + i * s.fontSize * 1.4} key={i}>
            {line}
          </tspan>
        ))}
      </text>
    </>
  );
}
