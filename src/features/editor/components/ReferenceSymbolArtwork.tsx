import type { BoardElement } from '../../documents/domain/document';

// Original, static SVG geometry. No imported SVG markup or remote artwork.
export function ReferenceSymbolArtwork({
  shape,
}: {
  shape: Extract<BoardElement, { kind: 'shape' }>['shape'];
}) {
  switch (shape) {
    case 'check':
      return <path d="M20 51 L41 72 L81 27" />;
    case 'check-circle':
      return (
        <>
          <circle cx="50" cy="50" r="40" />
          <path d="M28 50 L44 66 L73 34" />
        </>
      );
    case 'clock':
      return (
        <>
          <circle cx="50" cy="50" r="40" />
          <path d="M50 24 V50 L36 64" />
        </>
      );
    case 'alert-circle':
      return (
        <>
          <circle cx="50" cy="50" r="40" />
          <path d="M50 25 V56 M50 72 V73" />
        </>
      );
    case 'calendar':
      return (
        <>
          <rect x="14" y="21" width="72" height="66" rx="7" />
          <path d="M14 39 H86 M31 12 V29 M69 12 V29" />
        </>
      );
    case 'progress':
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M50 12 V27" transform={`rotate(${i * 45} 50 50)`} />
          ))}
        </>
      );
    case 'minus':
      return <path d="M23 50 H77" />;
    case 'arrow-down':
      return <path d="M50 15 V84 M27 61 L50 84 L73 61" />;
    case 'arrow-up':
      return <path d="M50 85 V16 M27 39 L50 16 L73 39" />;
    case 'arrow-left':
      return <path d="M85 50 H16 M39 27 L16 50 L39 73" />;
    case 'arrow-right':
      return <path d="M15 50 H84 M61 27 L84 50 L61 73" />;
    case 'arrow-down-circle':
      return (
        <>
          <circle cx="50" cy="50" r="40" />
          <path d="M50 27 V73 M31 54 L50 73 L69 54" />
        </>
      );
    case 'arrows-up-down':
      return <path d="M32 15 V85 M16 69 L32 85 L48 69 M68 85 V15 M52 31 L68 15 L84 31" />;
    case 'refresh':
      return (
        <path d="M18 40 A34 34 0 0 1 78 25 L85 34 M85 13 V34 H64 M82 60 A34 34 0 0 1 22 75 L15 66 M15 87 V66 H36" />
      );
    default:
      return null;
  }
}
