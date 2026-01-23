import { useStore } from "../context/store";

export default function Toolkit() {
  const selected = useStore((s) => s.selectedId);
  const addContent = useStore((s) => s.addContent);
  const createSection = useStore((s) => s.createSection);

  return (
    <aside className="fixed left-4 bottom-4 z-50 w-[220px] space-y-2 rounded-2xl border border-zinc-200 bg-white p-3 shadow-lg">
      <button
        onClick={() => createSection()}
        className="w-full rounded-xl bg-black px-3 py-2 text-sm font-medium text-white"
      >
        ➕ Add Section
      </button>

      <button
        disabled={!selected}
        onClick={() => addContent(selected!, { type: "text", value: "Hello world" })}
        className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm disabled:opacity-40"
      >
        Add Text
      </button>

      <button
        disabled={!selected}
        onClick={() => addContent(selected!, { type: "emoji", value: "😊" })}
        className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm disabled:opacity-40"
      >
        Add Emoji
      </button>

      <button
        disabled={!selected}
        className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm disabled:opacity-40"
      >
        Add Image
      </button>

      <div className="text-xs text-zinc-500">
        Selected: {selected ? selected.slice(0, 6) : "none"}
      </div>
    </aside>
  );
}
