# 🪑 3D Workspace Configurator

Ứng dụng web cho phép người dùng tự thiết kế góc làm việc 3D: kéo thả, xoay, đổi vật liệu / màu sắc, lưu / tải lại layout. Toàn bộ render bằng **Three.js + React Three Fiber**, không cần asset `.glb` ngoài — mọi vật thể được dựng procedural từ primitive geometry với texture sinh trên canvas.

![hero](docs/hero.png)

---

## ✨ Tính năng chính

### Core 3D
- **78 vật thể** dựng sẵn ở 9 category (bàn, ghế, thiết bị, đèn, trang trí, lưu trữ, văn phòng phẩm, thể dục, treo tường)
- **TransformControls gizmo** (Blender-style) di chuyển / xoay / phóng vật thể
- **Snap to grid** 5 cm / 15° khi giữ chế độ snap
- **Selection outline** wireframe + bbox highlight khi hover / select
- **Floating quick-actions** bám theo vật được chọn: xoay ±15°/±90°, reset, duplicate, xoá

### Visual quality
- **PBR materials** — `MeshStandardMaterial` + `MeshPhysicalMaterial` (clearcoat / sheen)
- **Procedural textures** sinh trên `<canvas>` (gỗ sồi / óc chó / sồi trắng / vải / da / kim loại mờ / noise)
- **Rounded edges** trên tất cả bề mặt phẳng dùng `RoundedBoxGeometry`
- **HDRI environment** (10 preset: apartment / studio / sunset / night / forest…)
- **SoftShadows + ContactShadows** — bóng mềm PCSS thay cho shadow map cứng
- **Postprocessing** — SSAO + Bloom + Vignette + SMAA via `@react-three/postprocessing`
- **Lighting rig** — Key (directional + shadow) + Rim (xanh phía sau) + Hemisphere fill + Ambient

### Workflow
- **Undo / Redo** dạng snapshot stack (limit 50)
- **Auto-save** vào `localStorage` mỗi action
- **JSON Import / Export** thiết kế
- **Screenshot PNG** chụp canvas hiện tại
- **Phòng có thể đổi kích thước** (3 – 12 m) và màu tường / sàn
- **BOM realtime** — tổng giá VND theo từng vật phẩm

### UX
- **Hotkeys Blender-style** — `G/R/S` (translate/rotate/scale), `Del`/`X` xoá, `⌘Z/⌘⇧Z` undo/redo, `⌘D` duplicate, `Esc` deselect
- **Tìm kiếm + filter category** trong sidebar catalog
- **Numeric inputs** chính xác cho vị trí / xoay / scale trong Inspector
- **Material preset** 10 mẫu (gỗ sồi, óc chó, đá cẩm thạch, thép đen, nhôm mờ, vải xám, da nâu, kính…)

---

## 🛠️ Tech Stack

| Layer | Lib |
|---|---|
| Build | Vite 5 + React 18 + TypeScript |
| 3D engine | three 0.169 |
| React-Three integration | `@react-three/fiber` 8 |
| 3D helpers | `@react-three/drei` 9 (TransformControls, OrbitControls, ContactShadows, SoftShadows, Environment, Html, Grid, GizmoHelper) |
| Postprocessing | `@react-three/postprocessing` 2 + `postprocessing` 6 |
| State | Zustand 5 (+ `subscribeWithSelector`) |
| Styling | TailwindCSS 3 |
| Other | `uuid`, `lz-string`, `three-stdlib` (RoundedBoxGeometry) |

---

## 📂 Cấu trúc thư mục

```text
src/
├── components/
│   ├── canvas/
│   │   ├── WorkspaceCanvas.tsx     # Canvas chính + lighting + postprocessing
│   │   ├── Scene/Room.tsx          # Sàn + 2 tường + chân tường
│   │   ├── ConfigurableItem.tsx    # 1 vật thể + TransformControls
│   │   ├── PartMesh.tsx            # Render 1 part procedural
│   │   └── ItemQuickActions.tsx    # Floating toolbar bám theo vật được chọn
│   └── ui/
│       ├── SidebarCatalog.tsx      # Catalog 78 items + search + filter
│       ├── InspectorPanel.tsx      # Pos/Rot/Scale + Material editor + Room/Env
│       ├── Toolbar.tsx             # Translate/Rotate/Scale, Undo/Redo, Save/Load…
│       └── PriceSummary.tsx        # BOM realtime
├── data/
│   ├── itemsCatalog.ts             # 78 vật phẩm procedural
│   ├── materialPresets.ts          # 10 preset vật liệu
│   └── environmentPresets.ts       # 10 HDRI preset
├── store/
│   └── useWorkspaceStore.ts        # Zustand store + undo/redo + persistence
├── hooks/
│   └── useKeyboardShortcuts.ts     # Hotkeys G/R/S/Del/⌘Z/⌘D/Esc
├── lib/
│   └── textures.ts                 # Procedural canvas textures (wood/fabric/leather…)
├── types/
│   └── workspace.ts                # ItemInstance, RoomConfig, CatalogItem…
├── App.tsx
└── main.tsx
```

---

## 🚀 Bắt đầu

```bash
# Cài deps
npm install

# Dev server (http://localhost:5173)
npm run dev

# Production build
npm run build

# Preview build
npm run preview
```

---

## 🎮 Cách dùng

1. **Thêm vật thể** — click vào item bất kỳ trong sidebar bên trái
2. **Chọn vật thể** — click vào nó trong scene (gizmo + floating toolbar sẽ hiện)
3. **Di chuyển** — kéo gizmo, hoặc nhấn `G` rồi kéo
4. **Xoay nhanh** — dùng nút ⟳/⟲ trên floating toolbar, hoặc nhấn `R` rồi kéo
5. **Phóng to/thu nhỏ** — nhấn `S`, hoặc dùng slider trong Inspector
6. **Chỉnh màu/vật liệu** — Inspector bên phải có color picker + roughness/metalness + 10 preset
7. **Đổi phòng** — bỏ chọn vật thể, Inspector hiện slider kích thước phòng + màu tường/sàn + HDRI
8. **Lưu** — tự động lưu vào localStorage. Có thể export JSON từ toolbar nếu muốn backup
9. **Snap** — bật nút ⌗ trên toolbar để snap 5 cm / 15° khi kéo

### Hotkeys
| Phím | Hành động |
|---|---|
| `G` | Translate mode |
| `R` | Rotate mode |
| `S` | Scale mode |
| `Del` / `Backspace` / `X` | Xoá vật thể đang chọn |
| `⌘Z` (Ctrl+Z) | Undo |
| `⌘⇧Z` / `⌘Y` | Redo |
| `⌘D` | Duplicate vật thể đang chọn |
| `Esc` | Deselect |

---

## 📦 Catalog (78 items)

| Category | Count | Items tiêu biểu |
|---|---|---|
| 🪑 **Bàn** | 7 | Minimal, Standing Desk, L-Shape, Glass Top, Executive, Corner, Drafting |
| 💺 **Ghế** | 9 | Office Ergo, Gaming, Stool, Mesh, Lounge, Sofa 2 chỗ, Bean Bag, Bar Stool, Ottoman |
| 🖥️ **Thiết bị** | 20 | Ultrawide, Dual 27", Single 27", Curved, iMac, PC Tower RGB, Laptop, VR Headset, Mic Streamer, Webcam, Tai nghe Studio, Tablet, Phone Dock, Stream Deck, Drawing Tablet, Printer, Sound Card, Keyboard, Mouse, Speaker |
| 💡 **Đèn** | 7 | Đèn bàn, sàn, treo trần, LED RGB strip, Ring Streamer, Bias Light, Nến |
| 🪴 **Trang trí** | 12 | Plant nhỏ/lớn, Mug, Books, Photo Frame, Desk Clock, Globe, Vase hoa, Cactus, Hourglass, Camera cổ, Rubik |
| 📚 **Lưu trữ** | 6 | Bookshelf, Drawer, Filing Cabinet, Floating Shelf, Trash Bin, File Box |
| 📎 **Văn phòng** | 8 | Pen Holder, Notebook, Sticky Notes, Stapler, Tape, Calculator, Document Tray, Kéo |
| 🏋️ **Thể dục** | 4 | Tạ đôi, Yoga Mat (cuộn), Foam Roller, Resistance Band |
| 🖼️ **Treo tường** | 5 | Tranh, Whiteboard, Đồng hồ tường, Gương toàn thân, Pegboard |

---

## 🧠 Thiết kế kỹ thuật

### State (Zustand)
```ts
type WorkspaceState = {
  items: ItemInstance[];        // mảng vật thể trong scene
  room: RoomConfig;             // kích thước + màu phòng
  environment: { preset, intensity };
  selectedId: string | null;
  transformMode: 'translate' | 'rotate' | 'scale';
  snapEnabled: boolean;
  history: Snapshot[];          // undo stack (max 50)
  future: Snapshot[];           // redo stack
};
```

Mỗi action **destructive** (add/remove/duplicate/setRoom) push 1 snapshot vào history trước khi mutate. `updateItem` ở trong drag KHÔNG push history (đã push một lần ở `mouseDown` của TransformControls), tránh log dày đặc.

### Persistence
- Mỗi action gọi `save()` → ghi xuống `localStorage[workspace-configurator/v1]` dạng JSON
- `hydrate()` ở mount của `<App />` đọc lại

### Procedural catalog
Mỗi `CatalogItem` có mảng `parts`, mỗi part là 1 primitive geometry (`box` / `cylinder` / `sphere` / `torus`) với:
- Position, rotation, size (Vec3)
- `paintable: true` — dùng màu/material chung của instance
- `color`, `material`, `texture`, `emissive`… — override per-part
- `radius` — bo góc cho box (dùng `RoundedBoxGeometry`)
- `clearcoat` / `sheen` — bật `MeshPhysicalMaterial`

Texture được sinh procedural trên `<canvas>` 512×512 và cache module-level — không cần load asset ngoài.

### Postprocessing & autoClear fix
`postprocessing` lib khi mount EffectComposer **set `renderer.autoClear = false`** vĩnh viễn. `<ContactShadows>` của drei phụ thuộc `autoClear=true` để clear renderTarget mỗi frame — nếu không sẽ bị ghost trail.

Fix: component `<EnsureAutoClear />` trong `WorkspaceCanvas.tsx` dùng `useFrame(...,-10)` để re-assert `autoClear=true` đầu mỗi frame, trước cả ContactShadows. EffectComposer ở priority 1 vẫn save/restore autoClear quanh `composer.render()` nên không bị ảnh hưởng.

---

## 🗺️ Roadmap

### Đã làm ✅
- [x] Phase 0–5: Scaffold, Core 3D, Persistence, Polish 3D, UX layer
- [x] 78 procedural items, 10 HDRI, 10 material presets
- [x] Undo/Redo, Save/Load JSON, Screenshot PNG
- [x] Hotkeys Blender-style + Floating quick-actions

### Chưa làm
- [ ] **GLB models thật** — load `.glb` từ Sketchfab CC0 / Poly Haven song song procedural
- [ ] **Multi-select** (`Shift+click` + group transform)
- [ ] **Measure tool** — click 2 điểm đo khoảng cách
- [ ] **Camera presets** — Top / Iso / First-person (WASD)
- [ ] **Share via URL** — encode state vào `?d=...` qua `lz-string`
- [ ] **Export GLB** scene full
- [ ] **Day/Night slider** — slider giờ điều khiển màu + intensity của directional light
- [ ] **AR mode** trên mobile (`<model-viewer>` hoặc WebXR)
- [ ] **VR mode** với `@react-three/xr`
- [ ] **Cloud sync** Supabase auth + designs table
- [ ] **Real-time collab** (Yjs + WebRTC)
- [ ] **AI suggest layout** — gọi LLM với danh sách item → trả lại positions tối ưu
- [ ] **Quality preset** — Low/Med/High để tắt SSAO/Bloom/SoftShadows trên máy yếu
- [ ] **Collision detection** — AABB overlap highlight đỏ
- [ ] **i18n** EN/VI

---

## 📝 License

MIT — tự do clone, modify, dùng cho cả thương mại.
