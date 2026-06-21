import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Clothing,
  ClothingTemplate,
  CareScheme,
  WashCare,
  FabricType,
  CustomTag,
  ClothingStatus,
  StorageStatus,
  WashBatch,
  WashConflict,
  WearRecord,
  WashRecord,
  EliminationRecord,
} from '@/types';
import { BUILTIN_TEMPLATES, defaultWashCare } from '@/types';

function getWashMethod(item: Clothing): 'machine' | 'hand' | 'dryClean' {
  if (item.washCare.dryCleanSolvent !== 'notAllowed') return 'dryClean';
  if (item.washCare.machineWashable) return 'machine';
  return 'hand';
}

function detectConflicts(items: Clothing[]): WashConflict[] {
  const conflicts: WashConflict[] = [];

  const lightItems = items.filter((i) => i.colorDepth === 'light');
  const darkItems = items.filter((i) => i.colorDepth === 'dark');
  if (lightItems.length > 0 && darkItems.length > 0) {
    const colorBleedItems = items.filter((i) => i.tags.includes('colorBleed'));
    if (colorBleedItems.length > 0) {
      conflicts.push({
        type: 'color',
        severity: 'danger',
        message: '深浅色衣物混洗，且含有易染色衣物，可能会发生串色',
        items: colorBleedItems.map((i) => i.id),
      });
    } else {
      conflicts.push({
        type: 'color',
        severity: 'warning',
        message: '深浅色衣物混洗，建议分开洗涤以防止串色',
        items: items.map((i) => i.id),
      });
    }
  }

  const machineWash = items.filter((i) => getWashMethod(i) === 'machine');
  const handWash = items.filter((i) => getWashMethod(i) === 'hand');
  const dryClean = items.filter((i) => getWashMethod(i) === 'dryClean');
  const methods = [machineWash.length > 0, handWash.length > 0, dryClean.length > 0].filter(Boolean).length;
  if (methods > 1) {
    const mixedItems: string[] = [];
    if (handWash.length > 0) mixedItems.push(...handWash.map((i) => i.id));
    if (dryClean.length > 0) mixedItems.push(...dryClean.map((i) => i.id));
    conflicts.push({
      type: 'method',
      severity: 'danger',
      message: '包含不同洗涤方式的衣物，请分开处理',
      items: mixedItems,
    });
  }

  if (machineWash.length > 1) {
    const temps = new Set(machineWash.map((i) => i.washCare.maxWashTemp));
    if (temps.size > 1) {
      const minTemp = Math.min(...machineWash.map((i) => i.washCare.maxWashTemp));
      const highTempItems = machineWash.filter((i) => i.washCare.maxWashTemp > minTemp);
      conflicts.push({
        type: 'temperature',
        severity: 'warning',
        message: `衣物洗涤温度不同，建议按最低温度 ${minTemp}°C 洗涤`,
        items: highTempItems.map((i) => i.id),
      });
    }
  }

  const bleaches = new Set(items.map((i) => i.washCare.bleachType));
  if (bleaches.size > 1) {
    const notAllowedItems = items.filter((i) => i.washCare.bleachType === 'notAllowed');
    if (notAllowedItems.length > 0 && bleaches.has('allowed')) {
      conflicts.push({
        type: 'bleach',
        severity: 'danger',
        message: '含有不可漂白的衣物，请勿使用漂白剂',
        items: notAllowedItems.map((i) => i.id),
      });
    }
  }

  const delicateFabrics: FabricType[] = ['silk', 'wool', 'cashmere'];
  const delicateItems = items.filter((i) => i.fabrics.some((f) => delicateFabrics.includes(f)));
  const sturdyItems = items.filter((i) => !i.fabrics.some((f) => delicateFabrics.includes(f)));
  if (delicateItems.length > 0 && sturdyItems.length > 0 && getWashMethod(delicateItems[0]) === 'machine') {
    conflicts.push({
      type: 'fabric',
      severity: 'warning',
      message: '含有娇贵面料衣物，建议使用洗衣袋或单独洗涤',
      items: delicateItems.map((i) => i.id),
    });
  }

  return conflicts;
}

function generateBatches(items: Clothing[]): WashBatch[] {
  const batches: WashBatch[] = [];
  const machineWash = items.filter((i) => getWashMethod(i) === 'machine');
  const handWash = items.filter((i) => getWashMethod(i) === 'hand');
  const dryClean = items.filter((i) => getWashMethod(i) === 'dryClean');

  const lightMachine = machineWash.filter((i) => i.colorDepth === 'light');
  const darkMachine = machineWash.filter((i) => i.colorDepth === 'dark');
  const mediumMachine = machineWash.filter((i) => i.colorDepth === 'medium');

  if (lightMachine.length > 0) {
    const minTemp = Math.min(...lightMachine.map((i) => i.washCare.maxWashTemp));
    const bleach = lightMachine.every((i) => i.washCare.bleachType === 'allowed')
      ? 'allowed'
      : lightMachine.some((i) => i.washCare.bleachType === 'notAllowed')
      ? 'notAllowed'
      : 'nonChlorine';
    const drying = lightMachine[0].washCare.dryingMethod;
    const dryingTemp = Math.min(...lightMachine.map((i) => i.washCare.dryingTemp));
    const ironTemp = Math.min(...lightMachine.map((i) => i.washCare.maxIronTemp));

    batches.push({
      id: crypto.randomUUID(),
      name: '浅色机洗',
      type: 'lightMachine',
      colorDepth: 'light',
      washMethod: 'machine',
      items: lightMachine,
      maxTemp: minTemp,
      bleachType: bleach,
      dryingMethod: drying,
      dryingTemp,
      maxIronTemp: ironTemp,
      steps: [
        `将水温调至 ${minTemp}°C 以下`,
        bleach === 'allowed' ? '可使用适量漂白剂' : '请勿使用漂白剂',
        '选择轻柔/标准洗涤程序',
        `使用 ${dryingTemp}°C 以下温度${drying === 'tumbleDry' ? '滚筒烘干' : '晾干'}`,
        `熨烫温度不超过 ${ironTemp}°C`,
      ],
    });
  }

  if (darkMachine.length > 0 || mediumMachine.length > 0) {
    const darkItems = [...darkMachine, ...mediumMachine];
    const minTemp = Math.min(...darkItems.map((i) => i.washCare.maxWashTemp));
    const bleach = darkItems.every((i) => i.washCare.bleachType === 'allowed')
      ? 'allowed'
      : darkItems.some((i) => i.washCare.bleachType === 'notAllowed')
      ? 'notAllowed'
      : 'nonChlorine';
    const drying = darkItems[0].washCare.dryingMethod;
    const dryingTemp = Math.min(...darkItems.map((i) => i.washCare.dryingTemp));
    const ironTemp = Math.min(...darkItems.map((i) => i.washCare.maxIronTemp));

    batches.push({
      id: crypto.randomUUID(),
      name: '深色机洗',
      type: 'darkMachine',
      colorDepth: 'dark',
      washMethod: 'machine',
      items: darkItems,
      maxTemp: minTemp,
      bleachType: bleach,
      dryingMethod: drying,
      dryingTemp,
      maxIronTemp: ironTemp,
      steps: [
        `将水温调至 ${minTemp}°C 以下`,
        bleach === 'allowed' ? '可使用适量漂白剂' : '请勿使用漂白剂',
        '深色衣物翻面洗涤，减少褪色',
        '选择轻柔/标准洗涤程序',
        `使用 ${dryingTemp}°C 以下温度${drying === 'tumbleDry' ? '滚筒烘干' : '晾干'}`,
        `熨烫温度不超过 ${ironTemp}°C`,
      ],
    });
  }

  if (handWash.length > 0) {
    const minTemp = Math.min(...handWash.map((i) => i.washCare.maxWashTemp));
    const drying = handWash[0].washCare.dryingMethod;
    const ironTemp = Math.min(...handWash.map((i) => i.washCare.maxIronTemp));

    batches.push({
      id: crypto.randomUUID(),
      name: '手洗',
      type: 'handWash',
      colorDepth: 'mixed',
      washMethod: 'hand',
      items: handWash,
      maxTemp: minTemp,
      bleachType: 'notAllowed',
      dryingMethod: drying,
      dryingTemp: 60,
      maxIronTemp: ironTemp,
      steps: [
        `使用 ${minTemp}°C 以下温水`,
        '使用专用洗涤剂，轻轻揉搓',
        '请勿长时间浸泡',
        '多次漂清洗净洗涤剂',
        drying === 'flatDry' ? '平铺晾干，避免拉扯变形' : '悬挂滴干',
        `熨烫温度不超过 ${ironTemp}°C，建议垫布熨烫`,
      ],
    });
  }

  if (dryClean.length > 0) {
    const solvent = dryClean.every((i) => i.washCare.dryCleanSolvent === 'any')
      ? 'any'
      : dryClean.some((i) => i.washCare.dryCleanSolvent === 'petroleumOnly')
      ? 'petroleumOnly'
      : 'notAllowed';

    batches.push({
      id: crypto.randomUUID(),
      name: '干洗',
      type: 'dryClean',
      colorDepth: 'mixed',
      washMethod: 'dryClean',
      items: dryClean,
      maxTemp: 30,
      bleachType: 'notAllowed',
      dryingMethod: 'lineDry',
      dryingTemp: 60,
      maxIronTemp: 110,
      steps: [
        '送往专业干洗店',
        solvent === 'petroleumOnly' ? '请告知使用石油溶剂干洗' : '可使用常规干洗溶剂',
        '取衣后通风散味再收纳',
        '检查是否有缩水或变形',
      ],
    });
  }

  return batches;
}

interface ClothingState {
  clothing: Clothing[];
  templates: ClothingTemplate[];
  careSchemes: CareScheme[];
  basketItemIds: string[];
  removedBasketItemIds: string[];

  addClothing: (item: Partial<Clothing> & { name: string }) => string;
  addClothingBatch: (
    baseItem: Partial<Clothing> & { name: string },
    count: number,
    namePrefix?: string
  ) => string[];
  updateClothing: (id: string, item: Partial<Clothing>) => void;
  deleteClothing: (id: string) => void;
  getClothingById: (id: string) => Clothing | undefined;

  addCareScheme: (name: string, washCare: WashCare, description?: string) => string;
  deleteCareScheme: (id: string) => void;

  addToBasket: (id: string) => void;
  removeFromBasket: (id: string) => void;
  tempRemoveFromBasket: (id: string) => void;
  restoreToBasket: (id: string) => void;
  clearBasket: () => void;
  getBasketItems: () => Clothing[];
  getBasketConflicts: () => WashConflict[];
  getWashBatches: () => WashBatch[];
  completeWash: () => void;

  recordWear: (id: string, note?: string) => void;
  recordWash: (id: string, method: 'machine' | 'hand' | 'dryClean', note?: string) => void;

  updateStatus: (id: string, status: ClothingStatus) => void;
  updateStorageStatus: (id: string, status: StorageStatus) => void;
  eliminateClothing: (id: string, reason: string) => void;

  setCareReminder: (id: string, intervalDays: number) => void;
  getClothingNeedingCare: () => Clothing[];

  getActiveClothing: () => Clothing[];
  getEliminatedClothing: () => Clothing[];
}

export const useClothingStore = create<ClothingState>()(
  persist(
    (set, get) => {
      const builtinTemplatesWithIds: ClothingTemplate[] = BUILTIN_TEMPLATES.map((t, i) => ({
        ...t,
        id: `builtin-${i}`,
      }));

      return {
        clothing: [],
        templates: builtinTemplatesWithIds,
        careSchemes: [],
        basketItemIds: [],
        removedBasketItemIds: [],

        addClothing: (item) => {
          const id = crypto.randomUUID();
          const now = new Date().toISOString();
          const newItem: Clothing = {
            id,
            name: item.name,
            category: item.category || 'top',
            colorDepth: item.colorDepth || 'light',
            fabricComposition: item.fabricComposition || '',
            fabrics: item.fabrics || [],
            purchaseDate: item.purchaseDate || '',
            storageLocation: item.storageLocation || '',
            clothingPhoto: item.clothingPhoto || '',
            labelPhoto: item.labelPhoto || '',
            washCare: item.washCare || { ...defaultWashCare },
            tags: item.tags || [],
            status: item.status || 'normal',
            storageStatus: item.storageStatus || 'inUse',
            wearCount: item.wearCount || 0,
            washCount: item.washCount || 0,
            lastWashDate: item.lastWashDate || '',
            lastWearDate: item.lastWearDate || '',
            wearRecords: item.wearRecords || [],
            washRecords: item.washRecords || [],
            eliminationRecord: item.eliminationRecord,
            careReminderIntervalDays: item.careReminderIntervalDays,
            nextCareReminderDate: item.nextCareReminderDate,
            createdAt: now,
            updatedAt: now,
          };
          set((state) => ({ clothing: [...state.clothing, newItem] }));
          return id;
        },

        addClothingBatch: (baseItem, count, namePrefix) => {
          const ids: string[] = [];
          const prefix = namePrefix || baseItem.name;
          for (let i = 0; i < count; i++) {
            const name = count > 1 ? `${prefix} (${i + 1})` : baseItem.name;
            const id = get().addClothing({ ...baseItem, name });
            ids.push(id);
          }
          return ids;
        },

        updateClothing: (id, item) => {
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id ? { ...c, ...item, updatedAt: new Date().toISOString() } : c
            ),
          }));
        },

        deleteClothing: (id) => {
          set((state) => ({ clothing: state.clothing.filter((c) => c.id !== id) }));
        },

        getClothingById: (id) => {
          return get().clothing.find((c) => c.id === id);
        },

        addCareScheme: (name, washCare, description) => {
          const id = crypto.randomUUID();
          const scheme: CareScheme = {
            id,
            name,
            washCare: { ...washCare },
            description,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({ careSchemes: [...state.careSchemes, scheme] }));
          return id;
        },

        deleteCareScheme: (id) => {
          set((state) => ({ careSchemes: state.careSchemes.filter((s) => s.id !== id) }));
        },

        addToBasket: (id) => {
          set((state) => {
            if (state.basketItemIds.includes(id)) return state;
            return {
              basketItemIds: [...state.basketItemIds, id],
              removedBasketItemIds: state.removedBasketItemIds.filter((rid) => rid !== id),
            };
          });
        },

        removeFromBasket: (id) => {
          set((state) => ({
            basketItemIds: state.basketItemIds.filter((bid) => bid !== id),
          }));
        },

        tempRemoveFromBasket: (id) => {
          set((state) => {
            if (state.removedBasketItemIds.includes(id)) return state;
            return {
              basketItemIds: state.basketItemIds.filter((bid) => bid !== id),
              removedBasketItemIds: [...state.removedBasketItemIds, id],
            };
          });
        },

        restoreToBasket: (id) => {
          set((state) => {
            if (state.basketItemIds.includes(id)) return state;
            return {
              basketItemIds: [...state.basketItemIds, id],
              removedBasketItemIds: state.removedBasketItemIds.filter((rid) => rid !== id),
            };
          });
        },

        clearBasket: () => {
          set({ basketItemIds: [], removedBasketItemIds: [] });
        },

        getBasketItems: () => {
          const { clothing, basketItemIds } = get();
          return clothing.filter((c) => basketItemIds.includes(c.id));
        },

        getBasketConflicts: () => {
          const items = get().getBasketItems();
          return detectConflicts(items);
        },

        getWashBatches: () => {
          const items = get().getBasketItems();
          return generateBatches(items);
        },

        completeWash: () => {
          const { basketItemIds } = get();
          const now = new Date().toISOString();
          set((state) => ({
            clothing: state.clothing.map((c) => {
              if (!basketItemIds.includes(c.id)) return c;
              const method = getWashMethod(c);
              const record: WashRecord = {
                id: crypto.randomUUID(),
                date: now,
                method: method as 'machine' | 'hand' | 'dryClean',
              };
              return {
                ...c,
                washCount: c.washCount + 1,
                lastWashDate: now,
                washRecords: [...c.washRecords, record],
                updatedAt: now,
              };
            }),
            basketItemIds: [],
            removedBasketItemIds: [],
          }));
        },

        recordWear: (id, note) => {
          const now = new Date().toISOString();
          const record: WearRecord = {
            id: crypto.randomUUID(),
            date: now,
            note,
          };
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id
                ? {
                    ...c,
                    wearCount: c.wearCount + 1,
                    lastWearDate: now,
                    wearRecords: [...c.wearRecords, record],
                    updatedAt: now,
                  }
                : c
            ),
          }));
        },

        recordWash: (id, method, note) => {
          const now = new Date().toISOString();
          const record: WashRecord = {
            id: crypto.randomUUID(),
            date: now,
            method,
            note,
          };
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id
                ? {
                    ...c,
                    washCount: c.washCount + 1,
                    lastWashDate: now,
                    washRecords: [...c.washRecords, record],
                    updatedAt: now,
                  }
                : c
            ),
          }));
        },

        updateStatus: (id, status) => {
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c
            ),
          }));
        },

        updateStorageStatus: (id, status) => {
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id ? { ...c, storageStatus: status, updatedAt: new Date().toISOString() } : c
            ),
          }));
        },

        eliminateClothing: (id, reason) => {
          const now = new Date().toISOString();
          const record: EliminationRecord = {
            date: now,
            reason,
          };
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id
                ? {
                    ...c,
                    status: 'eliminated',
                    eliminationRecord: record,
                    updatedAt: now,
                  }
                : c
            ),
          }));
        },

        setCareReminder: (id, intervalDays) => {
          const now = new Date();
          const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000).toISOString();
          set((state) => ({
            clothing: state.clothing.map((c) =>
              c.id === id
                ? {
                    ...c,
                    careReminderIntervalDays: intervalDays,
                    nextCareReminderDate: nextDate,
                    updatedAt: new Date().toISOString(),
                  }
                : c
            ),
          }));
        },

        getClothingNeedingCare: () => {
          const now = new Date().toISOString();
          return get().clothing.filter(
            (c) =>
              c.status !== 'eliminated' &&
              c.nextCareReminderDate &&
              c.nextCareReminderDate <= now
          );
        },

        getActiveClothing: () => {
          return get().clothing.filter((c) => c.status !== 'eliminated');
        },

        getEliminatedClothing: () => {
          return get().clothing.filter((c) => c.status === 'eliminated');
        },
      };
    },
    { name: 'clothing-store' }
  )
);
