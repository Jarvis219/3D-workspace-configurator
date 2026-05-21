import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type {
  EnvironmentPreset,
  ItemInstance,
  RoomConfig,
  Vec3,
  WorkspaceDesign,
} from '../types/workspace';
import { catalogById } from '../data/itemsCatalog';

const STORAGE_KEY = 'workspace-configurator/v1';
const HISTORY_LIMIT = 50;

type Snapshot = {
  items: ItemInstance[];
  room: RoomConfig;
  environment: WorkspaceDesign['environment'];
};

const defaultRoom: RoomConfig = {
  width: 6,
  depth: 6,
  height: 3,
  wallColor: '#e8e4dc',
  floorColor: '#7a5a3a',
};

const defaultEnvironment: WorkspaceDesign['environment'] = {
  preset: 'apartment',
  intensity: 0.6,
};

type State = {
  items: ItemInstance[];
  room: RoomConfig;
  environment: WorkspaceDesign['environment'];
  selectedId: string | null;
  transformMode: 'translate' | 'rotate' | 'scale';
  snapEnabled: boolean;
  showGrid: boolean;
  showShadows: boolean;
  history: Snapshot[];
  future: Snapshot[];
};

type Actions = {
  addItem: (modelId: string, position?: Vec3) => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;
  updateItem: (id: string, patch: Partial<ItemInstance>) => void;
  updateMaterial: (id: string, patch: Partial<ItemInstance['material']>) => void;
  select: (id: string | null) => void;
  setTransformMode: (m: State['transformMode']) => void;
  toggleSnap: () => void;
  toggleGrid: () => void;
  toggleShadows: () => void;
  setEnvironment: (preset: EnvironmentPreset) => void;
  setEnvIntensity: (v: number) => void;
  setRoom: (patch: Partial<RoomConfig>) => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  save: () => void;
  hydrate: () => void;
  exportJSON: () => string;
  importJSON: (json: string) => boolean;
};

const snapshot = (s: State): Snapshot => ({
  items: JSON.parse(JSON.stringify(s.items)),
  room: { ...s.room },
  environment: { ...s.environment },
});

const applySnapshot = (snap: Snapshot) => ({
  items: JSON.parse(JSON.stringify(snap.items)),
  room: { ...snap.room },
  environment: { ...snap.environment },
});

export const useWorkspaceStore = create<State & Actions>()(
  subscribeWithSelector((set, get) => ({
    items: [],
    room: defaultRoom,
    environment: defaultEnvironment,
    selectedId: null,
    transformMode: 'translate',
    snapEnabled: false,
    showGrid: true,
    showShadows: true,
    history: [],
    future: [],

    addItem: (modelId, position) => {
      const def = catalogById.get(modelId);
      if (!def) return;
      get().pushHistory();
      const instance: ItemInstance = {
        idInScene: uuid(),
        modelId,
        position: position ?? [0, def.baseY ?? 0, 0],
        rotation: [0, 0, 0],
        scale: def.defaultScale,
        material: { ...def.defaultMaterial },
      };
      set((s) => ({ items: [...s.items, instance], selectedId: instance.idInScene }));
      get().save();
    },

    removeItem: (id) => {
      get().pushHistory();
      set((s) => ({
        items: s.items.filter((i) => i.idInScene !== id),
        selectedId: s.selectedId === id ? null : s.selectedId,
      }));
      get().save();
    },

    duplicateItem: (id) => {
      const item = get().items.find((i) => i.idInScene === id);
      if (!item) return;
      get().pushHistory();
      const clone: ItemInstance = {
        ...JSON.parse(JSON.stringify(item)),
        idInScene: uuid(),
        position: [item.position[0] + 0.3, item.position[1], item.position[2] + 0.3],
      };
      set((s) => ({ items: [...s.items, clone], selectedId: clone.idInScene }));
      get().save();
    },

    updateItem: (id, patch) => {
      set((s) => ({
        items: s.items.map((i) => (i.idInScene === id ? { ...i, ...patch } : i)),
      }));
      get().save();
    },

    updateMaterial: (id, patch) => {
      set((s) => ({
        items: s.items.map((i) =>
          i.idInScene === id ? { ...i, material: { ...i.material, ...patch } } : i,
        ),
      }));
      get().save();
    },

    select: (id) => set({ selectedId: id }),
    setTransformMode: (m) => set({ transformMode: m }),
    toggleSnap: () => set((s) => ({ snapEnabled: !s.snapEnabled })),
    toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
    toggleShadows: () => set((s) => ({ showShadows: !s.showShadows })),
    setEnvironment: (preset) => {
      set((s) => ({ environment: { ...s.environment, preset } }));
      get().save();
    },
    setEnvIntensity: (v) => {
      set((s) => ({ environment: { ...s.environment, intensity: v } }));
      get().save();
    },
    setRoom: (patch) => {
      get().pushHistory();
      set((s) => ({ room: { ...s.room, ...patch } }));
      get().save();
    },

    pushHistory: () => {
      const snap = snapshot(get() as State);
      set((s) => ({
        history: [...s.history.slice(-(HISTORY_LIMIT - 1)), snap],
        future: [],
      }));
    },

    undo: () => {
      const { history } = get();
      if (history.length === 0) return;
      const prev = history[history.length - 1];
      const current = snapshot(get() as State);
      set((s) => ({
        ...applySnapshot(prev),
        history: s.history.slice(0, -1),
        future: [...s.future, current],
        selectedId: null,
      }));
      get().save();
    },

    redo: () => {
      const { future } = get();
      if (future.length === 0) return;
      const next = future[future.length - 1];
      const current = snapshot(get() as State);
      set((s) => ({
        ...applySnapshot(next),
        history: [...s.history, current],
        future: s.future.slice(0, -1),
        selectedId: null,
      }));
      get().save();
    },

    clear: () => {
      get().pushHistory();
      set({ items: [], selectedId: null });
      get().save();
    },

    save: () => {
      try {
        const { items, room, environment } = get();
        const design: WorkspaceDesign = {
          version: 1,
          items,
          room,
          environment,
          meta: { name: 'My Workspace', updatedAt: Date.now() },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(design));
      } catch {
        /* quota / disabled */
      }
    },

    hydrate: () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const design = JSON.parse(raw) as WorkspaceDesign;
        if (design.version !== 1) return;
        set({
          items: design.items ?? [],
          room: design.room ?? defaultRoom,
          environment: design.environment ?? defaultEnvironment,
        });
      } catch {
        /* ignore corrupt */
      }
    },

    exportJSON: () => {
      const { items, room, environment } = get();
      const design: WorkspaceDesign = {
        version: 1,
        items,
        room,
        environment,
        meta: { name: 'My Workspace', updatedAt: Date.now() },
      };
      return JSON.stringify(design, null, 2);
    },

    importJSON: (json) => {
      try {
        const design = JSON.parse(json) as WorkspaceDesign;
        if (design.version !== 1 || !Array.isArray(design.items)) return false;
        get().pushHistory();
        set({
          items: design.items,
          room: design.room ?? defaultRoom,
          environment: design.environment ?? defaultEnvironment,
          selectedId: null,
        });
        get().save();
        return true;
      } catch {
        return false;
      }
    },
  })),
);
