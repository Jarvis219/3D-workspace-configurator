import type { EnvironmentPreset } from '../types/workspace';

export const environmentPresets: { id: EnvironmentPreset; label: string }[] = [
  { id: 'apartment', label: 'Căn hộ' },
  { id: 'city', label: 'Thành phố' },
  { id: 'dawn', label: 'Bình minh' },
  { id: 'forest', label: 'Rừng' },
  { id: 'lobby', label: 'Sảnh' },
  { id: 'night', label: 'Đêm' },
  { id: 'park', label: 'Công viên' },
  { id: 'studio', label: 'Studio' },
  { id: 'sunset', label: 'Hoàng hôn' },
  { id: 'warehouse', label: 'Nhà kho' },
];
