import { useEffect, useMemo, useRef, useState } from "react";
import { useDrop } from "react-dnd";
import { useStore } from "../context/store";
import Section from "./Section";
import type { Connection, Point, Section as SectionType } from "../types";

type DragItem = {
  type: "SECTION";
  id: string;
  startX: number;
  startY: number;
};

function centerOf(section: SectionType): Point {
  const w = section.size?.w ?? 180;
  const h = section.size?.h ?? 90;
  return { x: section.position.x + w / 2, y: section.position.y + h / 2 };
}

function curvePath(a: Point, b: Point): string {
  const dx = Math.abs(b.x - a.x);
  const c1 = { x: a.x + dx * 0.35, y: a.y };
  const c2 = { x: b.x - dx * 0.35, y: b.y };
  return `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
}

export default function Canvas() {
  const sections = useStore((s) => s.sections);
  const rootIds = useStore((s) => s.rootIds);

  const createSection = useStore((s) => s.createSection);
  const moveSection = useStore((s) => s.moveSection);
  const setSelected = useStore((s) => s.setSelected);

  const connections = useStore((s) => s.connections);
  const connectFromId = useStore((s) => s.connectFromId);
  const cancelConnect = useStore((s) => s.cancelConnect);

  // IMPORTANT: preview needs coordinates in the 5000x3000 surface space,
  // not viewport space. So we measure relative to the surface div.
  const boardRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  const [previewTo, setPreviewTo] = useState<Point | null>(null);

  useEffect(() => {
    if (rootIds.length === 0) createSection();
  }, [rootIds.length, createSection]);

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "SECTION",

      // smooth movement during drag
      hover: (item: DragItem, monitor) => {
        const delta = monitor.getDifferenceFromInitialOffset();
        if (!delta) return;

        const x = Math.round(item.startX + delta.x);
        const y = Math.round(item.startY + delta.y);

        moveSection(item.id, x, y);
      },

      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }),
      }),
    }),
    [moveSection]
  );

  drop(boardRef);

  const renderedPaths = useMemo(() => {
    return connections
      .map((c: Connection) => {
        const from = sections[c.fromId];
        const to = sections[c.toId];
        if (!from || !to) return null;

        const a = centerOf(from);
        const b = centerOf(to);
        return { id: c.id, d: curvePath(a, b) };
      })
      .filter((x): x is { id: string; d: string } => x !== null);
  }, [connections, sections]);

  const previewPath = useMemo(() => {
    if (!connectFromId || !previewTo) return null;
    const from = sections[connectFromId];
    if (!from) return null;

    const a = centerOf(from);
    return curvePath(a, previewTo);
  }, [connectFromId, previewTo, sections]);

  return (
    <div
      ref={boardRef}
      className={[
        "relative h-screen w-screen bg-zinc-50",
        isOver ? "bg-zinc-100" : "bg-zinc-50",
      ].join(" ")}
      onMouseDown={(e) => {
        if (e.target === boardRef.current) setSelected(null);
      }}
      onMouseMove={(e) => {
        if (!connectFromId) return;

        const surface = surfaceRef.current;
        if (!surface) return;

        const rect = surface.getBoundingClientRect();
        // mouse position in *surface coordinates* (accounts for scroll)
        setPreviewTo({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }}
      onMouseUp={() => {
        // releasing on empty surface cancels (cards will stopPropagation on mouseup)
        if (connectFromId) cancelConnect();
      }}
    >
      {/* Big board surface */}
      <div ref={surfaceRef} className="relative h-[3000px] w-[5000px]">
        {/* Connections behind cards */}
        <svg className="pointer-events-none absolute inset-0" width={5000} height={3000}>
          {renderedPaths.map((p) => (
            <path
              key={p.id}
              d={p.d}
              fill="none"
              stroke="rgba(24,24,27,0.25)"
              strokeWidth={2}
            />
          ))}

          {previewPath && (
            <path
              d={previewPath}
              fill="none"
              stroke="rgba(24,24,27,0.25)"
              strokeWidth={2}
              strokeDasharray="6 6"
            />
          )}
        </svg>

        {rootIds.map((id) => (
          <Section key={id} id={id} />
        ))}
      </div>

      <button
        onClick={() => createSection()}
        className="absolute right-6 top-6 rounded-xl bg-black px-4 py-2 text-sm font-medium text-white shadow"
      >
        + Add section
      </button>
    </div>
  );
}
