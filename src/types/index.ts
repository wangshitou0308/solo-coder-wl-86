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

export type FabricType = 'cotton' | 'wool' | 'silk' | 'polyester' | 'linen' | 'nylon' | 'acrylic' | 'spandex' | 'cashmere' | 'down';

export type ClothingStatus = 'normal' | 'needRepair' | 'needLint' | 'pendingDryClean' | 'eliminated';

export type StorageStatus = 'inUse' | 'stored' | 'pendingStore';

export type CustomTag = 'valuable' | 'colorBleed' | 'baby' | 'sport' | 'work' | 'casual' | 'formal' | 'favorite';

export interface WearRecord {
  id: string;
  date: string;
  note?: string;
}

export interface WashRecord {
  id: string;
  date: string;
  method: 'machine' | 'hand' | 'dryClean';
  note?: string;
}

export interface EliminationRecord {
  date: string;
  reason: string;
}

export interface Clothing {
  id: string;
  name: string;
  category: ClothingCategory;
  colorDepth: ColorDepth;
  fabricComposition: string;
  fabrics: FabricType[];
  purchaseDate: string;
  storageLocation: string;
  clothingPhoto: string;
  labelPhoto: string;
  washCare: WashCare;
  tags: CustomTag[];
  status: ClothingStatus;
  storageStatus: StorageStatus;
  wearCount: number;
  washCount: number;
  lastWashDate: string;
  lastWearDate: string;
  wearRecords: WearRecord[];
  washRecords: WashRecord[];
  eliminationRecord?: EliminationRecord;
  careReminderIntervalDays?: number;
  nextCareReminderDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClothingTemplate {
  id: string;
  name: string;
  category: ClothingCategory;
  colorDepth: ColorDepth;
  fabrics: FabricType[];
  fabricComposition: string;
  washCare: WashCare;
  tags: CustomTag[];
  description?: string;
}

export interface CareScheme {
  id: string;
  name: string;
  washCare: WashCare;
  description?: string;
  createdAt: string;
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

export interface WashConflict {
  type: 'color' | 'temperature' | 'method' | 'bleach' | 'fabric';
  severity: 'warning' | 'danger';
  message: string;
  items: string[];
}

export interface WashBatch {
  id: string;
  name: string;
  type: 'lightMachine' | 'darkMachine' | 'handWash' | 'dryClean' | 'delicate';
  colorDepth: ColorDepth | 'mixed';
  washMethod: 'machine' | 'hand' | 'dryClean';
  items: Clothing[];
  maxTemp: number;
  bleachType: WashCare['bleachType'];
  dryingMethod: WashCare['dryingMethod'];
  dryingTemp: number;
  maxIronTemp: number;
  steps: string[];
}

export interface LaundryBasket {
  itemIds: string[];
  removedItemIds: string[];
  batches: WashBatch[];
  conflicts: WashConflict[];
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

export const FABRIC_LABELS: Record<FabricType, string> = {
  cotton: '棉',
  wool: '羊毛',
  silk: '真丝',
  polyester: '聚酯纤维',
  linen: '亚麻',
  nylon: '锦纶',
  acrylic: '腈纶',
  spandex: '氨纶',
  cashmere: '羊绒',
  down: '羽绒',
};

export const STATUS_LABELS: Record<ClothingStatus, string> = {
  normal: '正常',
  needRepair: '需修补',
  needLint: '需除毛',
  pendingDryClean: '待干洗',
  eliminated: '已淘汰',
};

export const STORAGE_STATUS_LABELS: Record<StorageStatus, string> = {
  inUse: '当季使用',
  stored: '已收纳',
  pendingStore: '待清洗后收纳',
};

export const TAG_LABELS: Record<CustomTag, string> = {
  valuable: '贵重',
  colorBleed: '易染色',
  baby: '宝宝衣物',
  sport: '健身服',
  work: '工作装',
  casual: '休闲',
  formal: '正式',
  favorite: '心爱',
};

export const TAG_COLORS: Record<CustomTag, string> = {
  valuable: 'bg-amber-100 text-amber-700',
  colorBleed: 'bg-red-100 text-red-700',
  baby: 'bg-pink-100 text-pink-700',
  sport: 'bg-green-100 text-green-700',
  work: 'bg-blue-100 text-blue-700',
  casual: 'bg-purple-100 text-purple-700',
  formal: 'bg-slate-100 text-slate-700',
  favorite: 'bg-rose-100 text-rose-700',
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

export const BUILTIN_TEMPLATES: Omit<ClothingTemplate, 'id'>[] = [
  {
    name: '棉质T恤',
    category: 'top',
    colorDepth: 'light',
    fabrics: ['cotton'],
    fabricComposition: '100%棉',
    description: '日常穿着的棉质T恤，可机洗',
    washCare: {
      maxWashTemp: 40,
      machineWashable: true,
      bleachType: 'nonChlorine',
      dryingMethod: 'tumbleDry',
      dryingTemp: 60,
      maxIronTemp: 200,
      dryCleanSolvent: 'notAllowed',
    },
    tags: ['casual'],
  },
  {
    name: '羊毛衫',
    category: 'top',
    colorDepth: 'medium',
    fabrics: ['wool'],
    fabricComposition: '100%羊毛',
    description: '纯羊毛针织衫，需小心护理',
    washCare: {
      maxWashTemp: 30,
      machineWashable: false,
      bleachType: 'notAllowed',
      dryingMethod: 'flatDry',
      dryingTemp: 60,
      maxIronTemp: 110,
      dryCleanSolvent: 'any',
    },
    tags: ['valuable'],
  },
  {
    name: '羽绒服',
    category: 'outerwear',
    colorDepth: 'dark',
    fabrics: ['down', 'polyester'],
    fabricComposition: '面料:100%聚酯纤维,填充:白鸭绒',
    description: '冬季保暖羽绒服',
    washCare: {
      maxWashTemp: 30,
      machineWashable: true,
      bleachType: 'notAllowed',
      dryingMethod: 'tumbleDry',
      dryingTemp: 60,
      maxIronTemp: 110,
      dryCleanSolvent: 'notAllowed',
    },
    tags: ['casual'],
  },
  {
    name: '真丝连衣裙',
    category: 'dress',
    colorDepth: 'light',
    fabrics: ['silk'],
    fabricComposition: '100%桑蚕丝',
    description: '高档真丝连衣裙，需轻柔护理',
    washCare: {
      maxWashTemp: 30,
      machineWashable: false,
      bleachType: 'notAllowed',
      dryingMethod: 'dripDry',
      dryingTemp: 60,
      maxIronTemp: 110,
      dryCleanSolvent: 'any',
    },
    tags: ['valuable', 'formal'],
  },
  {
    name: '牛仔外套',
    category: 'outerwear',
    colorDepth: 'dark',
    fabrics: ['cotton'],
    fabricComposition: '100%棉牛仔布',
    description: '经典牛仔外套',
    washCare: {
      maxWashTemp: 40,
      machineWashable: true,
      bleachType: 'notAllowed',
      dryingMethod: 'lineDry',
      dryingTemp: 80,
      maxIronTemp: 200,
      dryCleanSolvent: 'notAllowed',
    },
    tags: ['casual', 'colorBleed'],
  },
  {
    name: '商务衬衫',
    category: 'top',
    colorDepth: 'light',
    fabrics: ['cotton', 'polyester'],
    fabricComposition: '65%棉 35%聚酯纤维',
    description: '商务正装衬衫',
    washCare: {
      maxWashTemp: 40,
      machineWashable: true,
      bleachType: 'allowed',
      dryingMethod: 'lineDry',
      dryingTemp: 80,
      maxIronTemp: 200,
      dryCleanSolvent: 'any',
    },
    tags: ['work', 'formal'],
  },
  {
    name: '运动速干衣',
    category: 'top',
    colorDepth: 'medium',
    fabrics: ['polyester', 'spandex'],
    fabricComposition: '88%聚酯纤维 12%氨纶',
    description: '健身运动速干面料',
    washCare: {
      maxWashTemp: 40,
      machineWashable: true,
      bleachType: 'notAllowed',
      dryingMethod: 'lineDry',
      dryingTemp: 60,
      maxIronTemp: 110,
      dryCleanSolvent: 'notAllowed',
    },
    tags: ['sport'],
  },
  {
    name: '羊绒大衣',
    category: 'outerwear',
    colorDepth: 'dark',
    fabrics: ['cashmere', 'wool'],
    fabricComposition: '90%羊毛 10%羊绒',
    description: '高档羊绒混纺大衣',
    washCare: {
      maxWashTemp: 30,
      machineWashable: false,
      bleachType: 'notAllowed',
      dryingMethod: 'flatDry',
      dryingTemp: 60,
      maxIronTemp: 110,
      dryCleanSolvent: 'any',
    },
    tags: ['valuable', 'formal'],
  },
];
