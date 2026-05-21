import { useEffect } from 'react';
import WorkspaceCanvas from './components/canvas/WorkspaceCanvas';
import SidebarCatalog from './components/ui/SidebarCatalog';
import InspectorPanel from './components/ui/InspectorPanel';
import Toolbar from './components/ui/Toolbar';
import PriceSummary from './components/ui/PriceSummary';
import { useWorkspaceStore } from './store/useWorkspaceStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export default function App() {
  const hydrate = useWorkspaceStore((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useKeyboardShortcuts();

  return (
    <div className="flex h-full w-full overflow-hidden">
      <SidebarCatalog />
      <div className="relative flex-1">
        <Toolbar />
        <WorkspaceCanvas />
        <PriceSummary />
      </div>
      <InspectorPanel />
    </div>
  );
}
