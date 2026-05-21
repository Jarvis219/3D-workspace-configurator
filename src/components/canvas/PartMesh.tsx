import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';
import type { CatalogPart, MaterialState } from '../../types/workspace';
import { getTexture } from '../../lib/textures';

type Props = {
  part: CatalogPart;
  itemMaterial: MaterialState;
};

export default function PartMesh({ part, itemMaterial }: Props) {
  const geometry = useMemo(() => {
    switch (part.shape) {
      case 'box': {
        const r = part.radius ?? 0;
        if (r > 0) {
          const minDim = Math.min(part.size[0], part.size[1], part.size[2]);
          const radius = Math.min(r, minDim / 2 - 0.001);
          return new RoundedBoxGeometry(part.size[0], part.size[1], part.size[2], 4, radius);
        }
        return new THREE.BoxGeometry(part.size[0], part.size[1], part.size[2]);
      }
      case 'cylinder':
        return new THREE.CylinderGeometry(part.size[0], part.size[1], part.size[2], 32);
      case 'sphere':
        return new THREE.SphereGeometry(part.size[0], 32, 24);
      case 'torus':
        return new THREE.TorusGeometry(part.size[0], part.size[1], 16, 32);
    }
  }, [part.shape, part.size, part.radius]);

  const paintable = part.paintable !== false && !part.color;
  const color = paintable ? itemMaterial.color : (part.color ?? '#888');
  const roughness = part.material?.roughness ?? (paintable ? itemMaterial.roughness : 0.5);
  const metalness = part.material?.metalness ?? (paintable ? itemMaterial.metalness : 0.2);

  const map = part.texture ? getTexture(part.texture) : null;
  const useClearcoat = (part.clearcoat ?? 0) > 0;
  const useSheen = (part.sheen ?? 0) > 0;
  const usePhysical = useClearcoat || useSheen;

  return (
    <mesh
      castShadow
      receiveShadow
      geometry={geometry}
      position={part.position}
      rotation={part.rotation ?? [0, 0, 0]}
    >
      {usePhysical ? (
        <meshPhysicalMaterial
          color={color}
          map={map ?? undefined}
          roughness={roughness}
          metalness={metalness}
          emissive={part.emissive ?? '#000000'}
          emissiveIntensity={part.emissiveIntensity ?? 0}
          envMapIntensity={1}
          clearcoat={part.clearcoat ?? 0}
          clearcoatRoughness={0.1}
          sheen={part.sheen ?? 0}
          sheenRoughness={0.5}
          sheenColor={color}
        />
      ) : (
        <meshStandardMaterial
          color={color}
          map={map ?? undefined}
          roughness={roughness}
          metalness={metalness}
          emissive={part.emissive ?? '#000000'}
          emissiveIntensity={part.emissiveIntensity ?? 0}
          envMapIntensity={1}
        />
      )}
    </mesh>
  );
}
