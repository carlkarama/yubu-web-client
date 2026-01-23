import React, { useRef, useMemo } from "react";
import { useDrag } from "react-dnd";
import { useStore } from "../context/store";
import { Content } from "../types";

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

  const content = section.content;
  let firstTextIndex = -1;
  let firstText: Extract<Content, { type: "text" }> | undefined;

  for (let i = 0; i < content.length; i++) {
    const c = content[i];
    if (c.type === "text") {
      firstTextIndex = i;
      firstText = c;
      break;
    }
  }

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
        zIndex: section.zIndex,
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

        {content.map((c, i) => {
          if (c.type === "text") return null;

          if (c.type === "emoji") {
            return (
              <div key={i} className="text-sm text-zinc-800">
                {c.value}
              </div>
            );
          }

          if (c.type === "image") {
            return <img key={i} src={c.src} className="w-full rounded-lg" />;
          }

          if (c.type === "video") {
            return <video key={i} src={c.src} controls className="w-full rounded-lg" />;
          }

          if (c.type === "drawing") {
            return (
              <div key={i} className="text-xs text-zinc-500">
                Drawing ({c.path.length} points)
              </div>
            );
          }

          return null;
        })}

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
