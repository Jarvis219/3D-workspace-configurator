import type { MaterialState } from '../types/workspace';

export const materialPresets: { id: string; label: string; material: MaterialState }[] = [
  { id: 'oak', label: 'Gỗ Sồi', material: { color: '#b08254', roughness: 0.7, metalness: 0.05 } },
  { id: 'walnut', label: 'Gỗ Óc Chó', material: { color: '#5a3a22', roughness: 0.65, metalness: 0.05 } },
  { id: 'white_oak', label: 'Sồi Trắng', material: { color: '#d4b890', roughness: 0.7, metalness: 0.05 } },
  { id: 'marble', label: 'Đá Cẩm Thạch', material: { color: '#f0f0f0', roughness: 0.2, metalness: 0.05 } },
  { id: 'black_steel', label: 'Thép Đen', material: { color: '#1a1a1a', roughness: 0.25, metalness: 0.9 } },
  { id: 'brushed_alu', label: 'Nhôm Mờ', material: { color: '#c0c0c0', roughness: 0.35, metalness: 0.85 } },
  { id: 'matte_black', label: 'Đen Mờ', material: { color: '#222222', roughness: 0.85, metalness: 0.05 } },
  { id: 'fabric_grey', label: 'Vải Xám', material: { color: '#888a90', roughness: 0.95, metalness: 0 } },
  { id: 'leather_brown', label: 'Da Nâu', material: { color: '#5a3a22', roughness: 0.55, metalness: 0.1 } },
  { id: 'glass', label: 'Kính', material: { color: '#cfe4ff', roughness: 0.05, metalness: 0.3 } },
];
