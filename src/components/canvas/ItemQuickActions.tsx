import { Html } from '@react-three/drei';
import type { ItemInstance, Vec3 } from '../../types/workspace';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

type Props = {
  item: ItemInstance;
  bboxHeight: number;
};

const TAU = Math.PI * 2;
const normalize = (r: number) => ((r % TAU) + TAU) % TAU;

export default function ItemQuickActions({ item, bboxHeight }: Props) {
  const updateItem = useWorkspaceStore((s) => s.updateItem);
  const pushHistory = useWorkspaceStore((s) => s.pushHistory);
  const duplicateItem = useWorkspaceStore((s) => s.duplicateItem);
  const removeItem = useWorkspaceStore((s) => s.removeItem);

  const rotateY = (deltaDeg: number, snap?: boolean) => {
    pushHistory();
    const delta = (deltaDeg * Math.PI) / 180;
    let y = item.rotation[1] + delta;
    if (snap) {
      const step = Math.PI / 2;
      y = Math.round(y / step) * step;
    }
    const rotation: Vec3 = [item.rotation[0], normalize(y), item.rotation[2]];
    updateItem(item.idInScene, { rotation });
  };

  const resetRotation = () => {
    pushHistory();
    updateItem(item.idInScene, { rotation: [0, 0, 0] });
  };

  return (
    <Html
      position={[0, bboxHeight + 0.25, 0]}
      center
      zIndexRange={[100, 0]}
      style={{ pointerEvents: 'none' }}
      wrapperClass="quick-actions-wrap"
    >
      <div
        className="pointer-events-auto flex items-center gap-0.5 rounded-lg border border-border bg-panel/95 px-1 py-1 shadow-xl backdrop-blur-md"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <QABtn title="Xoay -90°" onClick={() => rotateY(-90, true)}>⟲⟲</QABtn>
        <QABtn title="Xoay -15°" onClick={() => rotateY(-15)}>⟲</QABtn>
        <QABtn title="Đặt lại xoay" onClick={resetRotation}>◎</QABtn>
        <QABtn title="Xoay +15°" onClick={() => rotateY(15)}>⟳</QABtn>
        <QABtn title="Xoay +90°" onClick={() => rotateY(90, true)}>⟳⟳</QABtn>
        <Sep />
        <QABtn title="Nhân bản (⌘D)" onClick={() => duplicateItem(item.idInScene)}>⧉</QABtn>
        <QABtn danger title="Xoá (Del)" onClick={() => removeItem(item.idInScene)}>🗑</QABtn>
      </div>
    </Html>
  );
}

function Sep() {
  return <div className="mx-0.5 h-5 w-px bg-border" />;
}

function QABtn({
  children,
  onClick,
  title,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
  danger?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`flex h-7 min-w-[28px] items-center justify-center rounded-md px-1.5 text-xs transition-colors ${
        danger
          ? 'text-red-300 hover:bg-[#3a1f24]'
          : 'text-white/85 hover:bg-border hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}
