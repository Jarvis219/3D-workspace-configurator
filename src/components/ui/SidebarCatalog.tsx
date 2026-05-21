import { useMemo, useState } from 'react';
import { itemsCatalog, categoryLabels } from '../../data/itemsCatalog';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import type { CatalogCategory } from '../../types/workspace';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);

export default function SidebarCatalog() {
  const addItem = useWorkspaceStore((s) => s.addItem);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<CatalogCategory | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return itemsCatalog.filter(
      (i) =>
        (active === 'all' || i.category === active) &&
        (q === '' || i.name.toLowerCase().includes(q) || i.modelId.includes(q)),
    );
  }, [query, active]);

  const cats: (CatalogCategory | 'all')[] = [
    'all',
    'desk',
    'seating',
    'tech',
    'lighting',
    'decor',
    'storage',
    'office',
    'fitness',
    'wall',
  ];

  return (
    <aside className="flex h-full w-72 flex-col border-r border-border bg-panel">
      <div className="border-b border-border p-3">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-lg">🪑</span>
          <h1 className="text-sm font-semibold tracking-wide text-white/90">Workspace Configurator</h1>
        </div>
        <input
          type="text"
          placeholder="Tìm đồ vật..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-1 border-b border-border p-2">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`rounded-md px-2 py-1 text-xs transition-colors ${
              active === c
                ? 'bg-accent text-black'
                : 'bg-panel2 text-white/70 hover:bg-border hover:text-white'
            }`}
          >
            {c === 'all' ? 'Tất cả' : categoryLabels[c]}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="grid grid-cols-2 gap-2">
          {filtered.map((item) => (
            <button
              key={item.modelId}
              onClick={() => addItem(item.modelId)}
              className="group flex flex-col items-start rounded-lg border border-border bg-panel2 p-2 text-left transition-all hover:border-accent hover:bg-border"
            >
              <ItemThumb modelId={item.modelId} />
              <div className="mt-1 line-clamp-2 text-xs font-medium text-white/90">{item.name}</div>
              <div className="mt-0.5 text-[10px] text-white/50">{formatPrice(item.price)}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border p-2 text-[10px] text-white/40">
        Click vào item để thêm vào phòng. Click vào vật thể trong scene để chọn.
      </div>
    </aside>
  );
}

const iconMap: Record<string, string> = {
  desk: '🪑',
  seating: '💺',
  tech: '🖥️',
  lighting: '💡',
  decor: '🪴',
  storage: '📚',
  office: '📎',
  fitness: '🏋️',
  wall: '🖼️',
};

function ItemThumb({ modelId }: { modelId: string }) {
  const item = itemsCatalog.find((i) => i.modelId === modelId);
  return (
    <div className="flex h-14 w-full items-center justify-center rounded-md bg-gradient-to-br from-[#1a1f2a] to-[#0d1017] text-2xl">
      {iconMap[item?.category ?? 'desk']}
    </div>
  );
}
