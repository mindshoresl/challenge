import { create } from 'zustand';

interface CollectionUI {
  selectedId: string | null;
  select: (id: string | null) => void;
}

export const useCollectionUI = create<CollectionUI>((set) => ({
  selectedId: null,
  select: (id) => set({ selectedId: id }),
}));
