import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type { Section, Content } from "../types";

type Store = {
  sections: Record<string, Section>;
  rootIds: string[];

  createSection: (parentId?: string) => string;
  moveSection: (id: string, x: number, y: number) => void;
  updateContent: (sectionId: string, index: number, patch: Partial<Content>) => void;

  setSelected: (id: string | null) => void;
  selectedId: string | null;

  addContent: (sectionId: string, content: Content) => void;

  bringToFront: (id: string) => void;
};

function nextSpawnPosition(existingCount: number) {
  const baseX = 60;
  const baseY = 60;
  const stepX = 40;
  const stepY = 40;
  const perRow = 8;

  const col = existingCount % perRow;
  const row = Math.floor(existingCount / perRow);

  return { x: baseX + col * stepX, y: baseY + row * stepY };
}

export const useStore = create<Store>((set, get) => ({
  sections: {},
  rootIds: [],
  selectedId: null,

  createSection: (parentId) => {
    const id = uuid();

    const state = get();
    const existingCount = state.rootIds.length;
    const position = nextSpawnPosition(existingCount);

    const maxZ =
      Math.max(
        0,
        ...Object.values(state.sections).map(
          (s: any) => (s?.zIndex as number) ?? 0
        )
      ) + 1;

    const newSection: Section = {
      id,
      parentId: parentId ?? null,
      children: [],
      content: [],
      position: position,
      ...({ zIndex: maxZ } as any),
    };

    set((prev) => {
      const sections = { ...prev.sections, [id]: newSection };

      let rootIds = prev.rootIds;

      if (!parentId) {
        rootIds = [...prev.rootIds, id];
      } else {
        const parent = prev.sections[parentId];
        if (parent) {
          const nextParent = {
            ...parent,
            children: [...(parent.children ?? []), id],
          };
          sections[parentId] = nextParent as any;
        } else {
          rootIds = [...prev.rootIds, id];
        }
      }

      return { sections, rootIds, selectedId: id };
    });

    return id;
  },

  updateContent: (sectionId, index, patch) => {
    set((prev) => {
      const s = prev.sections[sectionId];
      if (!s) return prev;

      const next = [...(s.content ?? [])];
      const current = next[index];
      if (!current) return prev;

      next[index] = { ...current, ...patch } as any;

      return {
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...s,
            content: next,
          } as any,
        },
      };
    });
  },


  moveSection: (id, x, y) => {
    set((prev) => {
      const s = prev.sections[id];
      if (!s) return prev;

      return {
        sections: {
          ...prev.sections,
          [id]: {
            ...s,
            position: { x, y },
          } as any,
        },
      };
    });
  },

  setSelected: (id) => set({ selectedId: id }),

  addContent: (sectionId, content) => {
    set((prev) => {
      const s = prev.sections[sectionId];
      if (!s) return prev;

      return {
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...s,
            content: [...(s.content ?? []), content],
          } as any,
        },
      };
    });
  },

  bringToFront: (id) => {
    set((prev) => {
      const s = prev.sections[id];
      if (!s) return prev;

      const nextZ =
        Math.max(
          0,
          ...Object.values(prev.sections).map(
            (sec: any) => (sec?.zIndex as number) ?? 0
          )
        ) + 1;

      return {
        sections: {
          ...prev.sections,
          [id]: {
            ...s,
            ...({ zIndex: nextZ } as any),
          },
        },
      };
    });
  },
}));
