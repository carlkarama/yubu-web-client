import { create } from "zustand";
import { v4 as uuid } from "uuid";
import type { Section, Content, Point, Connection } from "../types";

type Store = {
  sections: Record<string, Section>;
  rootIds: string[];
  selectedId: string | null;

  // cards
  createSection: (parentId?: string | null) => string;
  moveSection: (id: string, x: number, y: number) => void;
  setSectionSize: (id: string, size: { w: number; h: number }) => void;

  // content
  addContent: (sectionId: string, content: Content) => void;
  updateContent: (sectionId: string, index: number, patch: Partial<Content>) => void;

  // selection / layering
  setSelected: (id: string | null) => void;
  bringToFront: (id: string) => void;

  // connections
  connections: Connection[];
  connectFromId: string | null;
  startConnect: (fromId: string) => void;
  cancelConnect: () => void;
  finishConnect: (toId: string) => void;
  removeConnection: (connectionId: string) => void;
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

  connections: [],
  connectFromId: null,

  setSectionSize: (id, size) => {
    set((prev) => {
      const s = prev.sections[id];
      if (!s) return prev;

      const same =
        s.size?.w === size.w &&
        s.size?.h === size.h;

      if (same) return prev;

      return {
        sections: {
          ...prev.sections,
          [id]: {
            ...s,
            size,
          },
        },
      };
    });
  },

  startConnect: (fromId) => set({ connectFromId: fromId }),

  cancelConnect: () => set({ connectFromId: null }),

  finishConnect: (toId) => {
    set((prev) => {
      const fromId = prev.connectFromId;
      if (!fromId) return prev;
      if (fromId === toId) return { ...prev, connectFromId: null };

      const exists = prev.connections.some(
        (c) => c.fromId === fromId && c.toId === toId
      );
      if (exists) return { ...prev, connectFromId: null };

      const id = crypto.randomUUID();

      return {
        connections: [...prev.connections, { id, fromId, toId }],
        connectFromId: null,
      };
    });
  },

  removeConnection: (connectionId) => {
    set((prev) => ({
      connections: prev.connections.filter((c) => c.id !== connectionId),
    }));
  },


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

      const content = s.content ?? [];
      if (index < 0 || index >= content.length) return prev;

      const current = content[index];
      let next: Content = current;

      switch (current.type) {
        case "text":
        case "emoji": {
          const value =
            "value" in patch && typeof patch.value === "string"
              ? patch.value
              : current.value;

          next = { ...current, value };
          break;
        }

        case "image":
        case "video": {
          const src =
            "src" in patch && typeof patch.src === "string" ? patch.src : current.src;

          next = { ...current, src };
          break;
        }

        case "drawing": {
          const path =
            "path" in patch && Array.isArray(patch.path) ? patch.path : current.path;

          next = { ...current, path };
          break;
        }
      }

      const nextContent = content.slice();
      nextContent[index] = next;

      return {
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...s,
            content: nextContent,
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
