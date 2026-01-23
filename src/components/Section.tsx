import React, { useRef, useMemo } from "react";
import { useDrag } from "react-dnd";
import { useStore } from "../context/store";

type DragItem = {
  type: "SECTION";
  id: string;
  startX: number;
  startY: number;
};

export default function Section({ id }: { id: string }) {
  const section = useStore((s) => s.sections[id]);
  const setSelected = useStore((s) => s.setSelected);
  const bringToFront = useStore((s) => s.bringToFront);
  const addContent = useStore((s) => s.addContent);
  const updateContent = useStore((s) => s.updateContent);

  const content = section.content ?? [];
  const firstTextIndex = content.findIndex((c) => c.type === "text");
  const firstText = firstTextIndex >= 0 ? (content[firstTextIndex] as any) : null;


  const ref = useRef<HTMLDivElement>(null);

  if (!section) return null;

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
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [id, section.position.x, section.position.y, bringToFront]
  );

  drag(ref);

  return (
    <div
      ref={ref}
      className={[
        "absolute w-72 cursor-grab select-none rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm",
        isDragging ? "opacity-60" : "opacity-100",
      ].join(" ")}
      style={{
        left: section.position.x,
        top: section.position.y,
        zIndex: (section as any).zIndex ?? 1,
      }}

      onMouseDown={() => {
        bringToFront(id);
        setSelected(id);
      }}
    >

      <div className="space-y-2">
        <textarea
          value={firstText?.value ?? ""}
          placeholder="Write here…"
          className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-zinc-400"
          rows={3}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onChange={(e) => {
            const nextVal = e.target.value;

            if (firstTextIndex === -1) {
              addContent(id, { type: "text", value: nextVal });
              return;
            }
            updateContent(id, firstTextIndex, { value: nextVal });
          }}
        />

        {content
          .map((c: any, i: number) => ({ c, i }))
          .filter(({ c }) => c.type !== "text")
          .map(({ c, i }) => (
            <div key={c.id ?? i} className="text-sm text-zinc-800">
              {c.type === "emoji" ? c.value : null}
            </div>
          ))}
          
        {content.length === 0 && (
          <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50 px-3 py-2">
            <div className="text-xs font-medium text-zinc-500">Empty section</div>
            <div className="mt-1 text-[11px] text-zinc-400">
              Type in the box above, or use the Toolkit.
            </div>
          </div>
        )}
      </div>


    </div>
  );
}
