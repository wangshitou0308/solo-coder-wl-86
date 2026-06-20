import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Incident } from '@/types';

interface IncidentState {
  incidents: Incident[];
  addIncident: (item: Omit<Incident, 'id' | 'createdAt'>) => string;
  updateIncident: (id: string, item: Partial<Incident>) => void;
  deleteIncident: (id: string) => void;
  getIncidentsByClothingId: (clothingId: string) => Incident[];
}

export const useIncidentStore = create<IncidentState>()(
  persist(
    (set, get) => ({
      incidents: [],
      addIncident: (item) => {
        const id = crypto.randomUUID();
        const newItem: Incident = {
          ...item,
          id,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ incidents: [...state.incidents, newItem] }));
        return id;
      },
      updateIncident: (id, item) => {
        set((state) => ({
          incidents: state.incidents.map((i) =>
            i.id === id ? { ...i, ...item } : i
          ),
        }));
      },
      deleteIncident: (id) => {
        set((state) => ({ incidents: state.incidents.filter((i) => i.id !== id) }));
      },
      getIncidentsByClothingId: (clothingId) => {
        return get().incidents.filter((i) => i.clothingId === clothingId);
      },
    }),
    { name: 'incident-store' }
  )
);
