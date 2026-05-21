export type Vec3 = [number, number, number];

export type MaterialState = {
  color: string;
  roughness: number;
  metalness: number;
};

export type ItemInstance = {
  idInScene: string;
  modelId: string;
  position: Vec3;
  rotation: Vec3;
  scale: number;
  material: MaterialState;
  locked?: boolean;
  visible?: boolean;
};

export type RoomConfig = {
  width: number;
  depth: number;
  height: number;
  wallColor: string;
  floorColor: string;
};

export type EnvironmentPreset =
  | 'apartment'
  | 'city'
  | 'dawn'
  | 'forest'
  | 'lobby'
  | 'night'
  | 'park'
  | 'studio'
  | 'sunset'
  | 'warehouse';

export type WorkspaceDesign = {
  version: 1;
  room: RoomConfig;
  items: ItemInstance[];
  environment: { preset: EnvironmentPreset; intensity: number };
  meta: { name: string; updatedAt: number };
};

export type CatalogCategory =
  | 'desk'
  | 'seating'
  | 'tech'
  | 'lighting'
  | 'decor'
  | 'storage'
  | 'office'
  | 'fitness'
  | 'wall';

export type TextureKind =
  | 'wood'
  | 'wood_dark'
  | 'wood_light'
  | 'fabric'
  | 'leather'
  | 'brushed_metal'
  | 'noise';

export type CatalogPart = {
  shape: 'box' | 'cylinder' | 'sphere' | 'torus';
  size: Vec3;
  position: Vec3;
  rotation?: Vec3;
  paintable?: boolean;
  material?: Partial<MaterialState>;
  /** Optional override color when item-level color shouldn't apply (e.g. screen). */
  color?: string;
  /** Emit light (for monitor screen / lamp bulb). */
  emissive?: string;
  emissiveIntensity?: number;
  /** Bevel radius for boxes (0 = sharp). Auto-clamped to half of smallest dimension. */
  radius?: number;
  /** Procedural texture applied as `map`. */
  texture?: TextureKind;
  /** Physical extras for premium look. */
  clearcoat?: number;
  sheen?: number;
};

export type CatalogItem = {
  modelId: string;
  name: string;
  category: CatalogCategory;
  price: number;
  /** Default uniform scale on insert. */
  defaultScale: number;
  /** Default material when adding to scene. */
  defaultMaterial: MaterialState;
  /** Procedural geometry parts. */
  parts: CatalogPart[];
  /** Approx footprint for collision (w, h, d). Auto-derived if missing. */
  bbox?: Vec3;
  /** Default Y offset so the item sits on a surface. */
  baseY?: number;
};
