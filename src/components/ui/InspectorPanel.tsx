import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { catalogById } from '../../data/itemsCatalog';
import { materialPresets } from '../../data/materialPresets';
import { environmentPresets } from '../../data/environmentPresets';
import type { Vec3 } from '../../types/workspace';

export default function InspectorPanel() {
  const selectedId = useWorkspaceStore((s) => s.selectedId);
  const item = useWorkspaceStore((s) => s.items.find((i) => i.idInScene === selectedId));
  const removeItem = useWorkspaceStore((s) => s.removeItem);
  const duplicateItem = useWorkspaceStore((s) => s.duplicateItem);
  const updateItem = useWorkspaceStore((s) => s.updateItem);
  const updateMaterial = useWorkspaceStore((s) => s.updateMaterial);
  const room = useWorkspaceStore((s) => s.room);
  const setRoom = useWorkspaceStore((s) => s.setRoom);
  const env = useWorkspaceStore((s) => s.environment);
  const setEnvironment = useWorkspaceStore((s) => s.setEnvironment);
  const setEnvIntensity = useWorkspaceStore((s) => s.setEnvIntensity);

  if (!item) {
    return (
      <aside className="flex h-full w-80 flex-col border-l border-border bg-panel">
        <SectionTitle title="Môi Trường" />
        <div className="space-y-3 p-3">
          <Field label="HDRI Preset">
            <select
              value={env.preset}
              onChange={(e) => setEnvironment(e.target.value as typeof env.preset)}
              className="w-full rounded-md border border-border bg-[#0d1017] px-2 py-1 text-sm"
            >
              {environmentPresets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Cường độ môi trường: ${env.intensity.toFixed(2)}`}>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={env.intensity}
              onChange={(e) => setEnvIntensity(Number(e.target.value))}
              className="w-full"
            />
          </Field>
        </div>

        <SectionTitle title="Phòng" />
        <div className="space-y-3 p-3">
          <Field label={`Rộng: ${room.width.toFixed(1)} m`}>
            <input
              type="range"
              min={3}
              max={12}
              step={0.5}
              value={room.width}
              onChange={(e) => setRoom({ width: Number(e.target.value) })}
            />
          </Field>
          <Field label={`Sâu: ${room.depth.toFixed(1)} m`}>
            <input
              type="range"
              min={3}
              max={12}
              step={0.5}
              value={room.depth}
              onChange={(e) => setRoom({ depth: Number(e.target.value) })}
            />
          </Field>
          <Field label={`Cao: ${room.height.toFixed(1)} m`}>
            <input
              type="range"
              min={2.4}
              max={4}
              step={0.1}
              value={room.height}
              onChange={(e) => setRoom({ height: Number(e.target.value) })}
            />
          </Field>
          <Field label="Màu tường">
            <input
              type="color"
              value={room.wallColor}
              onChange={(e) => setRoom({ wallColor: e.target.value })}
            />
          </Field>
          <Field label="Màu sàn">
            <input
              type="color"
              value={room.floorColor}
              onChange={(e) => setRoom({ floorColor: e.target.value })}
            />
          </Field>
        </div>

        <div className="mt-auto border-t border-border p-3 text-[11px] text-white/40">
          Chọn một vật thể trong scene để chỉnh sửa chi tiết.
        </div>
      </aside>
    );
  }

  const def = catalogById.get(item.modelId);
  const setPosAxis = (axis: 0 | 1 | 2, v: number) => {
    const position = [...item.position] as Vec3;
    position[axis] = v;
    updateItem(item.idInScene, { position });
  };
  const setRotAxis = (axis: 0 | 1 | 2, deg: number) => {
    const rotation = [...item.rotation] as Vec3;
    rotation[axis] = (deg * Math.PI) / 180;
    updateItem(item.idInScene, { rotation });
  };

  return (
    <aside className="flex h-full w-80 flex-col border-l border-border bg-panel">
      <div className="border-b border-border p-3">
        <div className="text-[11px] uppercase tracking-wider text-white/40">Đang chỉnh sửa</div>
        <div className="mt-0.5 text-sm font-semibold text-white">{def?.name ?? item.modelId}</div>
        <div className="mt-1 text-[10px] text-white/40">{item.idInScene.slice(0, 8)}</div>
        <div className="mt-2 flex gap-1">
          <button
            onClick={() => duplicateItem(item.idInScene)}
            className="flex-1 rounded-md bg-panel2 px-2 py-1 text-xs hover:bg-border"
          >
            ⧉ Nhân bản
          </button>
          <button
            onClick={() => removeItem(item.idInScene)}
            className="flex-1 rounded-md bg-[#3a1f24] px-2 py-1 text-xs text-red-300 hover:bg-[#4a2530]"
          >
            🗑 Xoá
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <SectionTitle title="Vị Trí (m)" />
        <div className="grid grid-cols-3 gap-2 p-3">
          {(['X', 'Y', 'Z'] as const).map((axis, i) => (
            <label key={axis} className="text-[10px] text-white/50">
              {axis}
              <input
                type="number"
                step={0.05}
                value={item.position[i].toFixed(2)}
                onChange={(e) => setPosAxis(i as 0 | 1 | 2, Number(e.target.value))}
                className="mt-1 text-xs"
              />
            </label>
          ))}
        </div>

        <SectionTitle title="Xoay (°)" />
        <div className="grid grid-cols-3 gap-2 p-3">
          {(['X', 'Y', 'Z'] as const).map((axis, i) => (
            <label key={axis} className="text-[10px] text-white/50">
              {axis}
              <input
                type="number"
                step={5}
                value={Math.round((item.rotation[i] * 180) / Math.PI)}
                onChange={(e) => setRotAxis(i as 0 | 1 | 2, Number(e.target.value))}
                className="mt-1 text-xs"
              />
            </label>
          ))}
        </div>

        <SectionTitle title={`Kích thước: ${item.scale.toFixed(2)}×`} />
        <div className="p-3">
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.05}
            value={item.scale}
            onChange={(e) => updateItem(item.idInScene, { scale: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        <SectionTitle title="Vật Liệu" />
        <div className="space-y-3 p-3">
          <Field label="Màu sắc">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={item.material.color}
                onChange={(e) => updateMaterial(item.idInScene, { color: e.target.value })}
              />
              <input
                type="text"
                value={item.material.color}
                onChange={(e) => updateMaterial(item.idInScene, { color: e.target.value })}
                className="flex-1 text-xs"
              />
            </div>
          </Field>
          <Field label={`Độ nhám: ${item.material.roughness.toFixed(2)}`}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={item.material.roughness}
              onChange={(e) => updateMaterial(item.idInScene, { roughness: Number(e.target.value) })}
            />
          </Field>
          <Field label={`Kim loại: ${item.material.metalness.toFixed(2)}`}>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={item.material.metalness}
              onChange={(e) => updateMaterial(item.idInScene, { metalness: Number(e.target.value) })}
            />
          </Field>

          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider text-white/40">Preset</div>
            <div className="grid grid-cols-2 gap-1">
              {materialPresets.map((p) => (
                <button
                  key={p.id}
                  onClick={() => updateMaterial(item.idInScene, p.material)}
                  className="flex items-center gap-1.5 rounded-md bg-panel2 px-2 py-1 text-[11px] hover:bg-border"
                >
                  <span
                    className="inline-block h-3 w-3 rounded border border-white/10"
                    style={{ background: p.material.color }}
                  />
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <div className="border-b border-t border-border bg-[#0a0c12] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">
      {title}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-wider text-white/50">{label}</span>
      {children}
    </label>
  );
}
