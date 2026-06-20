export interface WashCare {
  maxWashTemp: number;
  machineWashable: boolean;
  bleachType: 'allowed' | 'nonChlorine' | 'notAllowed';
  dryingMethod: 'tumbleDry' | 'lineDry' | 'flatDry' | 'dripDry';
  dryingTemp: number;
  maxIronTemp: number;
  dryCleanSolvent: 'any' | 'petroleumOnly' | 'notAllowed';
}

export type ClothingCategory = 'top' | 'bottom' | 'outerwear' | 'dress' | 'underwear' | 'accessory';

export type ColorDepth = 'light' | 'medium' | 'dark';

export interface Clothing {
  id: string;
  name: string;
  category: ClothingCategory;
  colorDepth: ColorDepth;
  fabricComposition: string;
  purchaseDate: string;
  storageLocation: string;
  clothingPhoto: string;
  labelPhoto: string;
  washCare: WashCare;
  createdAt: string;
  updatedAt: string;
}

export type IncidentType = 'shrinkage' | 'colorBleed' | 'pilling' | 'deformation' | 'fading' | 'other';

export interface Incident {
  id: string;
  clothingId: string;
  incidentType: IncidentType;
  date: string;
  description: string;
  causeAnalysis: string;
  wrongOperation: string;
  createdAt: string;
}

export const CATEGORY_LABELS: Record<ClothingCategory, string> = {
  top: '上装',
  bottom: '下装',
  outerwear: '外套',
  dress: '裙装',
  underwear: '内衣',
  accessory: '配饰',
};

export const COLOR_DEPTH_LABELS: Record<ColorDepth, string> = {
  light: '浅色',
  medium: '中色',
  dark: '深色',
};

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  shrinkage: '缩水',
  colorBleed: '染色',
  pilling: '起球',
  deformation: '变形',
  fading: '褪色',
  other: '其他',
};

export const BLEACH_TYPE_LABELS: Record<WashCare['bleachType'], string> = {
  allowed: '可漂白',
  nonChlorine: '仅非氯漂白',
  notAllowed: '不可漂白',
};

export const DRYING_METHOD_LABELS: Record<WashCare['dryingMethod'], string> = {
  tumbleDry: '滚筒烘干',
  lineDry: '悬挂晾干',
  flatDry: '平铺晾干',
  dripDry: '滴水晾干',
};

export const DRY_CLEAN_SOLVENT_LABELS: Record<WashCare['dryCleanSolvent'], string> = {
  any: '任何溶剂',
  petroleumOnly: '仅石油溶剂',
  notAllowed: '不可干洗',
};

export const defaultWashCare: WashCare = {
  maxWashTemp: 40,
  machineWashable: true,
  bleachType: 'notAllowed',
  dryingMethod: 'lineDry',
  dryingTemp: 60,
  maxIronTemp: 150,
  dryCleanSolvent: 'any',
};
