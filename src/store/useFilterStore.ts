
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Category } from '@/types/tutoring';

type FilterStore = {
  searchQuery: string;
  selectedCategory: Category | 'All';
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: Category | 'All') => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterStore>()(
  persist(
    (set) => ({
      searchQuery: '',
      selectedCategory: 'All',

      setSearchQuery: (query) => set({ searchQuery: query }),

      setSelectedCategory: (category) =>
        set({ selectedCategory: category }),

      clearFilters: () =>
        set({
          searchQuery: '',
          selectedCategory: 'All',
        }),
    }),
    {
      name: 'tutorhub-filters',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
