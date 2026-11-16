import { useEffect, useRef } from 'react';
import type { BoardElement } from '../../documents/domain/document';
export function InlineNoteEditor({
  note,
  selectText,
  onChange,
  onFinish,
}: {
  note: Extract<BoardElement, { kind: 'note' }>;
  selectText: boolean;
  onChange: (text: string) => void;
  onFinish: (focusCanvas?: boolean) => void;
}) {
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const element = input.current;
    element?.focus();
    if (selectText) element?.select();
    else element?.setSelectionRange(element.value.length, element.value.length);
  }, [note.id, selectText]);
  return (
    <g
      transform={`translate(${note.x} ${note.y}) rotate(${note.rotation} ${note.width / 2} ${note.height / 2})`}
      opacity={note.style.opacity}
    >
      <foreignObject width={note.width} height={note.height}>
        <textarea
          ref={input}
          className="inline-note-input"
          aria-label="Sticky note text"
          value={note.text}
          style={{
            backgroundColor: note.style.fill,
            color: note.style.textColor,
            fontSize: note.style.fontSize,
          }}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onFinish()}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (
              !e.nativeEvent.isComposing &&
              (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey)))
            ) {
              e.preventDefault();
              onFinish(true);
            }
          }}
          onKeyUp={(e) => e.stopPropagation()}
        />
      </foreignObject>
    </g>
  );
}
