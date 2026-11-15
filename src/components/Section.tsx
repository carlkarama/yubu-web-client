import { useRef, useState, useLayoutEffect, useEffect } from "react";
import { useDrag } from "react-dnd";
import { useStore } from "../context/store";
import type { Content } from "../types";

type DragItem = {
  type: "SECTION";
  id: string;
  startX: number;
  startY: number;
};

const MIN_W = 180;
const MIN_H = 90;
const PAD_X = 24;
const PAD_Y = 24;

function findFirstTextIndex(content: Content[]): number {
  return content.findIndex((c) => c.type === "text");
}

export default function Section({ id }: { id: string }) {
  const section = useStore((s) => s.sections[id]);
  const setSelected = useStore((s) => s.setSelected);
  const bringToFront = useStore((s) => s.bringToFront);
  const addContent = useStore((s) => s.addContent);
  const updateContent = useStore((s) => s.updateContent);
  const setSectionSize = useStore((s) => s.setSectionSize);

  // connections
  const startConnect = useStore((s) => s.startConnect);
  const connectFromId = useStore((s) => s.connectFromId);
  const finishConnect = useStore((s) => s.finishConnect);

  const [size, setSize] = useState<{ w: number; h: number }>({
    w: MIN_W,
    h: MIN_H,
  });

  const ref = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  if (!section) return null;

  const content = section.content ?? [];
  const firstTextIndex = findFirstTextIndex(content);
  const firstText =
    firstTextIndex !== -1 && content[firstTextIndex].type === "text"
      ? content[firstTextIndex]
      : undefined;

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "SECTION",
      item: (): DragItem => {
        bringToFront(id);
        return {
          type: "SECTION",
          id,
          startX: section.position.x,
          startY: section.position.y,
        };
      },
      collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    }),
    [id, section.position.x, section.position.y, bringToFront]
  );

  drag(ref);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const raw = firstText?.value ?? "";
    el.textContent = raw.length === 0 ? " " : raw;

    const rect = el.getBoundingClientRect();

    if (raw.trim().length === 0) {
      setSize({ w: MIN_W, h: MIN_H });
      return;
    }

    setSize({
      w: Math.max(MIN_W, Math.ceil(rect.width) + PAD_X),
      h: Math.max(MIN_H, Math.ceil(rect.height) + PAD_Y),
    });
  }, [firstText?.value]);

  useEffect(() => {
    setSectionSize(id, size);
  }, [id, size, setSectionSize]);

  const ensureTextBlock = () => {
    if (firstTextIndex !== -1) return;
    addContent(id, { type: "text", value: "" });
  };

  const onChangeText = (nextVal: string) => {
    if (firstTextIndex === -1) {
      addContent(id, { type: "text", value: nextVal });
      return;
    }
    updateContent(id, firstTextIndex, { value: nextVal });
  };

  const canFinishHere =
    connectFromId !== null && connectFromId !== id;

  return (
    <div
      ref={ref}
      className={[
        "group absolute rounded-2xl border border-zinc-200 bg-white shadow-sm",
        isDragging ? "opacity-60" : "opacity-100",
      ].join(" ")}
      style={{
        left: section.position.x,
        top: section.position.y,
        zIndex: section.zIndex ?? 1,
        width: size.w,
        height: size.h,
      }}
      onMouseDown={(e) => {
        bringToFront(id);
        setSelected(id);

        // clicking empty card surface focuses typing
        if (e.target === ref.current) {
          ensureTextBlock();
          textareaRef.current?.focus();
        }
      }}
      onMouseUp={(e) => {
        // IMPORTANT: stop Canvas from cancelling a pending connect
        e.stopPropagation();

        // If user is connecting and releases over this card, finish connection
        if (canFinishHere) {
          finishConnect(id);
        }
      }}
    >
      {/* Hidden measurer */}
      <div
        ref={measureRef}
        className="pointer-events-none absolute -left-[9999px] -top-[9999px] whitespace-pre text-sm leading-5"
      />

      <textarea
        ref={textareaRef}
        value={firstText?.value ?? ""}
        placeholder=""
        spellCheck={false}
        className="
          h-full w-full resize-none rounded-2xl bg-transparent
          px-3 py-3 text-sm leading-5 text-zinc-900 outline-none
          whitespace-pre
        "
        onMouseDown={(e) => e.stopPropagation()}
        onFocus={ensureTextBlock}
        onChange={(e) => onChangeText(e.target.value)}
      />

      {/* Connector handle (appears on hover) */}
      <div
        className="
          absolute -right-2 top-1/2 h-3 w-3 -translate-y-1/2
          rounded-full border border-zinc-300 bg-white shadow-sm
          opacity-0 group-hover:opacity-100
          cursor-crosshair
        "
        onMouseDown={(e) => {
          e.stopPropagation();
          startConnect(id);
        }}
        onMouseUp={(e) => {
          e.stopPropagation();
        }}
        title="Connect"
      />
    </div>
  );
}
