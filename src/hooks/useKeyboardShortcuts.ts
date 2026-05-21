import { useEffect } from 'react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';

export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const s = useWorkspaceStore.getState();

      // Modifier shortcuts
      if (e.metaKey || e.ctrlKey) {
        if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          s.undo();
          return;
        }
        if ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') {
          e.preventDefault();
          s.redo();
          return;
        }
        if (e.key.toLowerCase() === 'd' && s.selectedId) {
          e.preventDefault();
          s.duplicateItem(s.selectedId);
          return;
        }
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'g':
          s.setTransformMode('translate');
          break;
        case 'r':
          s.setTransformMode('rotate');
          break;
        case 's':
          s.setTransformMode('scale');
          break;
        case 'x':
        case 'delete':
        case 'backspace':
          if (s.selectedId) {
            e.preventDefault();
            s.removeItem(s.selectedId);
          }
          break;
        case 'escape':
          s.select(null);
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
