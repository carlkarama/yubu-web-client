import { useEffect, useRef } from "react";
import { useDrop } from "react-dnd";
import { useStore } from "../context/store";
import Section from "./Section";

type DragItem = {
  type: "SECTION";
  id: string;
  startX: number;
  startY: number;
};

export default function Canvas() {
  const rootIds = useStore((s) => s.rootIds);
  const createSection = useStore((s) => s.createSection);
  const moveSection = useStore((s) => s.moveSection);
  const setSelected = useStore((s) => s.setSelected);

  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (rootIds.length === 0) createSection();
  }, [rootIds.length, createSection]);

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "SECTION",
      drop: (item: DragItem, monitor) => {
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
    >
      <div className="relative h-[3000px] w-[5000px]">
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
