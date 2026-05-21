import { useRef } from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export default function Toolbar() {
  const transformMode = useWorkspaceStore((s) => s.transformMode);
  const setTransformMode = useWorkspaceStore((s) => s.setTransformMode);
  const snapEnabled = useWorkspaceStore((s) => s.snapEnabled);
  const toggleSnap = useWorkspaceStore((s) => s.toggleSnap);
  const showGrid = useWorkspaceStore((s) => s.showGrid);
  const toggleGrid = useWorkspaceStore((s) => s.toggleGrid);
  const showShadows = useWorkspaceStore((s) => s.showShadows);
  const toggleShadows = useWorkspaceStore((s) => s.toggleShadows);
  const undo = useWorkspaceStore((s) => s.undo);
  const redo = useWorkspaceStore((s) => s.redo);
  const clear = useWorkspaceStore((s) => s.clear);
  const exportJSON = useWorkspaceStore((s) => s.exportJSON);
  const importJSON = useWorkspaceStore((s) => s.importJSON);
  const historyLen = useWorkspaceStore((s) => s.history.length);
  const futureLen = useWorkspaceStore((s) => s.future.length);
  const fileRef = useRef<HTMLInputElement>(null);

  const downloadJSON = () => {
    const json = exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = importJSON(text);
    if (!ok) alert('File JSON không hợp lệ.');
    if (fileRef.current) fileRef.current.value = '';
  };

  const screenshot = () => {
    const renderer = (window as unknown as { __wsRenderer?: { domElement: HTMLCanvasElement } }).__wsRenderer;
    const canvas = renderer?.domElement;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `workspace-${Date.now()}.png`;
    a.click();
  };

  const reallyClear = () => {
    if (confirm('Xoá toàn bộ vật thể trong scene?')) clear();
  };

  return (
    <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex justify-center p-3">
      <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-border bg-panel/90 p-1.5 shadow-2xl backdrop-blur-md">
        <ToolGroup>
          <ToolButton active={transformMode === 'translate'} onClick={() => setTransformMode('translate')} title="Di chuyển (G)">
            ⇕
          </ToolButton>
          <ToolButton active={transformMode === 'rotate'} onClick={() => setTransformMode('rotate')} title="Xoay (R)">
            ↻
          </ToolButton>
          <ToolButton active={transformMode === 'scale'} onClick={() => setTransformMode('scale')} title="Phóng (S)">
            ⇲
          </ToolButton>
        </ToolGroup>

        <Sep />

        <ToolGroup>
          <ToolButton onClick={undo} disabled={historyLen === 0} title="Hoàn tác (⌘Z)">
            ↶
          </ToolButton>
          <ToolButton onClick={redo} disabled={futureLen === 0} title="Làm lại (⌘⇧Z)">
            ↷
          </ToolButton>
        </ToolGroup>

        <Sep />

        <ToolGroup>
          <ToolButton active={snapEnabled} onClick={toggleSnap} title="Snap lưới (5cm / 15°)">
            ⌗
          </ToolButton>
          <ToolButton active={showGrid} onClick={toggleGrid} title="Hiện/ẩn lưới">
            ▦
          </ToolButton>
          <ToolButton active={showShadows} onClick={toggleShadows} title="Bóng đổ">
            ☼
          </ToolButton>
        </ToolGroup>

        <Sep />

        <ToolGroup>
          <ToolButton onClick={downloadJSON} title="Lưu JSON">
            💾
          </ToolButton>
          <ToolButton onClick={() => fileRef.current?.click()} title="Tải JSON">
            📂
          </ToolButton>
          <ToolButton onClick={screenshot} title="Chụp ảnh PNG">
            📷
          </ToolButton>
          <ToolButton onClick={reallyClear} title="Xoá hết">
            🧹
          </ToolButton>
        </ToolGroup>

        <input ref={fileRef} type="file" accept="application/json" onChange={importFile} className="hidden" />
      </div>
    </div>
  );
}

function ToolGroup({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-0.5">{children}</div>;
}

function Sep() {
  return <div className="mx-1 h-6 w-px bg-border" />;
}

function ToolButton({
  children,
  active,
  disabled,
  onClick,
  title,
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors ${
        active
          ? 'bg-accent text-black'
          : disabled
            ? 'text-white/20'
            : 'text-white/80 hover:bg-border hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}
