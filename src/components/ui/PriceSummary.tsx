import { useMemo } from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { catalogById } from '../../data/itemsCatalog';

const formatPrice = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);

export default function PriceSummary() {
  const items = useWorkspaceStore((s) => s.items);

  const { total, counts } = useMemo(() => {
    let total = 0;
    const counts = new Map<string, { name: string; price: number; qty: number }>();
    for (const it of items) {
      const def = catalogById.get(it.modelId);
      if (!def) continue;
      total += def.price;
      const e = counts.get(it.modelId);
      if (e) e.qty += 1;
      else counts.set(it.modelId, { name: def.name, price: def.price, qty: 1 });
    }
    return { total, counts: Array.from(counts.values()) };
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-lg border border-border bg-panel/80 px-3 py-2 text-xs text-white/40 backdrop-blur">
        Bắt đầu bằng cách thêm bàn từ thanh bên ↖
      </div>
    );
  }

  return (
    <div className="absolute bottom-3 right-3 z-10 max-h-[280px] w-72 overflow-hidden rounded-xl border border-border bg-panel/90 shadow-2xl backdrop-blur-md">
      <div className="border-b border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white/70">
        Tổng kết — {items.length} vật phẩm
      </div>
      <div className="max-h-[180px] overflow-y-auto p-2 text-xs">
        {counts.map((c) => (
          <div key={c.name} className="flex items-center justify-between py-1">
            <span className="truncate text-white/70">
              {c.name} <span className="text-white/40">× {c.qty}</span>
            </span>
            <span className="text-white/60">{formatPrice(c.price * c.qty)}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-border bg-[#0a0c12] px-3 py-2">
        <span className="text-[11px] uppercase tracking-wider text-white/60">Tổng</span>
        <span className="text-sm font-semibold text-accent">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
