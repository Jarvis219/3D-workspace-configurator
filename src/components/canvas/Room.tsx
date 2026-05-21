import { useWorkspaceStore } from '../../store/useWorkspaceStore';

export default function Room() {
  const room = useWorkspaceStore((s) => s.room);
  const { width, depth, height, wallColor, floorColor } = room;

  return (
    <group>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={floorColor} roughness={0.75} metalness={0.05} />
      </mesh>

      {/* Back wall */}
      <mesh receiveShadow position={[0, height / 2, -depth / 2]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} metalness={0} />
      </mesh>

      {/* Left wall */}
      <mesh receiveShadow position={[-width / 2, height / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} metalness={0} />
      </mesh>

      {/* Baseboard hint */}
      <mesh position={[0, 0.04, -depth / 2 + 0.005]}>
        <boxGeometry args={[width, 0.08, 0.01]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.05} />
      </mesh>
      <mesh position={[-width / 2 + 0.005, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[depth, 0.08, 0.01]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.05} />
      </mesh>
    </group>
  );
}
