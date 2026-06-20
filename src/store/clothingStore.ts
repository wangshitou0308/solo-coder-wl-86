import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Clothing } from '@/types';

interface ClothingState {
  clothing: Clothing[];
  addClothing: (item: Omit<Clothing, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateClothing: (id: string, item: Partial<Clothing>) => void;
  deleteClothing: (id: string) => void;
  getClothingById: (id: string) => Clothing | undefined;
}

export const useClothingStore = create<ClothingState>()(
  persist(
    (set, get) => ({
      clothing: [],
      addClothing: (item) => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const newItem: Clothing = {
          ...item,
          id,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ clothing: [...state.clothing, newItem] }));
        return id;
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
    }),
    { name: 'clothing-store' }
  )
);
