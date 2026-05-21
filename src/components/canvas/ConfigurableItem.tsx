import { useEffect, useRef, useState } from 'react';
import { TransformControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { catalogById } from '../../data/itemsCatalog';
import type { ItemInstance, Vec3 } from '../../types/workspace';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import PartMesh from './PartMesh';
import ItemQuickActions from './ItemQuickActions';

type Props = { item: ItemInstance };

const round = (n: number, step: number) => Math.round(n / step) * step;

export default function ConfigurableItem({ item }: Props) {
  const def = catalogById.get(item.modelId);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const selectedId = useWorkspaceStore((s) => s.selectedId);
  const transformMode = useWorkspaceStore((s) => s.transformMode);
  const snapEnabled = useWorkspaceStore((s) => s.snapEnabled);
  const select = useWorkspaceStore((s) => s.select);
  const updateItem = useWorkspaceStore((s) => s.updateItem);
  const pushHistory = useWorkspaceStore((s) => s.pushHistory);
  const controls = useThree((s) => s.controls) as { enabled?: boolean } | null;

  const isSelected = selectedId === item.idInScene;

  // Keep group transform in sync when store changes (e.g. on undo)
  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;
    g.position.set(...item.position);
    g.rotation.set(...item.rotation);
    g.scale.setScalar(item.scale);
  }, [item.position, item.rotation, item.scale]);

  if (!def) return null;

  const handlePointerDown = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    select(item.idInScene);
  };

  const commit = () => {
    const g = groupRef.current;
    if (!g) return;
    const step = snapEnabled ? 0.05 : 0.0001;
    const position: Vec3 = [
      round(g.position.x, step),
      round(g.position.y, step),
      round(g.position.z, step),
    ];
    const rotStep = snapEnabled ? Math.PI / 12 : 0.0001;
    const rotation: Vec3 = [
      round(g.rotation.x, rotStep),
      round(g.rotation.y, rotStep),
      round(g.rotation.z, rotStep),
    ];
    const scale = round(g.scale.x, 0.05);
    updateItem(item.idInScene, { position, rotation, scale: Math.max(0.25, scale) });
  };

  return (
    <>
      <group
        ref={groupRef}
        position={item.position}
        rotation={item.rotation}
        scale={item.scale}
        onPointerDown={handlePointerDown}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {def.parts.map((part, i) => (
          <PartMesh key={i} part={part} itemMaterial={item.material} />
        ))}

        {(isSelected || hovered) && def.bbox && (
          <mesh position={[0, def.bbox[1] / 2, 0]}>
            <boxGeometry args={def.bbox} />
            <meshBasicMaterial
              color={isSelected ? '#7c9eff' : '#ffffff'}
              wireframe
              transparent
              opacity={isSelected ? 0.6 : 0.2}
            />
          </mesh>
        )}

        {isSelected && def.bbox && <ItemQuickActions item={item} bboxHeight={def.bbox[1]} />}
      </group>

      {isSelected && groupRef.current && (
        <TransformControls
          object={groupRef.current}
          mode={transformMode}
          translationSnap={snapEnabled ? 0.05 : null}
          rotationSnap={snapEnabled ? Math.PI / 12 : null}
          scaleSnap={snapEnabled ? 0.05 : null}
          onMouseDown={() => {
            pushHistory();
            if (controls) controls.enabled = false;
          }}
          onMouseUp={() => {
            if (controls) controls.enabled = true;
            commit();
          }}
        />
      )}
    </>
  );
}
