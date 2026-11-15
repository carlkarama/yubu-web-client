import type { BoardElement, Style } from '../../documents/domain/document';
import { wrapText } from '../sceneCommands';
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
        <circle cx="50" cy="28" r="15" />
        <path d="M17 90 C17 57 83 57 83 90 Z" />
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
