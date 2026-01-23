import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type { Section, Content, Point } from "../types";

type Store = {
  sections: Record<string, Section>;
  rootIds: string[];
  selectedId: string | null;

  createSection: (parentId?: string | null) => string;
  moveSection: (id: string, x: number, y: number) => void;

  addContent: (sectionId: string, content: Content) => void;
  updateContent: (
    sectionId: string,
    index: number,
    patch: Partial<Content>
  ) => void;

  setSelected: (id: string | null) => void;
  bringToFront: (id: string) => void;
};

function nextSpawnPosition(existingCount: number): Point {
  const baseX = 60;
  const baseY = 60;
  const stepX = 40;
  const stepY = 40;
  const perRow = 8;

  const col = existingCount % perRow;
  const row = Math.floor(existingCount / perRow);

  return { x: baseX + col * stepX, y: baseY + row * stepY };
}

function maxZIndex(sections: Record<string, Section>): number {
  return Math.max(0, ...Object.values(sections).map((s) => s.zIndex));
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

    const maxZ = maxZIndex(state.sections) + 1;

    const newSection: Section = {
      id,
      parentId: parentId ?? null,
      children: [],
      content: [],
      position,
      zIndex: maxZ,
    };

    set((prev) => {
      const sections: Record<string, Section> = {
        ...prev.sections,
        [id]: newSection,
      };

      let rootIds = prev.rootIds;

      if (!parentId) {
        rootIds = [...prev.rootIds, id];
      } else {
        const parent = prev.sections[parentId];
        if (parent) {
          sections[parentId] = {
            ...parent,
            children: [...parent.children, id],
          };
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

      const next = [...s.content];
      const current = next[index];
      if (!current) return prev;

      next[index] = { ...current, ...patch } as Content;

      return {
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...s,
            content: next,
          },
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
          },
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
            content: [...s.content, content],
          },
        },
      };
    });
  },

  bringToFront: (id) => {
    set((prev) => {
      const s = prev.sections[id];
      if (!s) return prev;

      const nextZ = maxZIndex(prev.sections) + 1;

      return {
        sections: {
          ...prev.sections,
          [id]: {
            ...s,
            zIndex: nextZ,
          },
        },
      };
    });
  },
}));
