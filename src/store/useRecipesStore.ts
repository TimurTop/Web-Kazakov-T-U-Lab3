'use client';

import { create } from 'zustand';
import {
  createRecipeAction,
  deleteRecipeAction,
  updateRecipeAction,
} from '@/actions/recipeActions';
import type { Recipe, RecipeFormData, RecipesApiResponse } from '@/types/recipe';

const PAGE_LIMIT = 6;

interface RecipesState {
  recipes: Recipe[];
  total: number;
  skip: number;
  searchQuery: string;
  isInitialized: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  isMutating: boolean;
  error: string | null;

  hydrateInitialData: (initial: RecipesApiResponse) => void;
  searchAndRefresh: (query: string) => Promise<void>;
  loadMore: () => Promise<void>;
  addRecipe: (data: RecipeFormData) => Promise<boolean>;
  editRecipe: (id: number, data: RecipeFormData) => Promise<boolean>;
  removeRecipe: (id: number) => Promise<boolean>;
  clearError: () => void;
}

export const useRecipesStore = create<RecipesState>((set, get) => ({
  recipes: [],
  total: 0,
  skip: 0,
  searchQuery: '',
  isInitialized: false,
  isRefreshing: false,
  isLoadingMore: false,
  isMutating: false,
  error: null,

  hydrateInitialData: (initial) => {
    if (get().isInitialized) return;
    set({
      recipes: initial.recipes,
      total: initial.total,
      skip: initial.recipes.length,
      isInitialized: true,
    });
  },

  searchAndRefresh: async (query) => {
    set({ searchQuery: query, isRefreshing: true, error: null });
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_LIMIT),
        skip: '0',
        search: query,
      });
      const res = await fetch(`/api/recipes?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Не удалось обновить список рецептов');
      }

      set({
        recipes: data.recipes,
        total: data.total,
        skip: data.recipes.length,
        isRefreshing: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Ошибка загрузки данных',
        isRefreshing: false,
      });
    }
  },

  loadMore: async () => {
    const { isLoadingMore, recipes, total, skip, searchQuery } = get();
    if (isLoadingMore || recipes.length >= total) return;

    set({ isLoadingMore: true, error: null });
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_LIMIT),
        skip: String(skip),
        search: searchQuery,
      });
      const res = await fetch(`/api/recipes?${params.toString()}`);
      const data: RecipesApiResponse & { error?: string } = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Не удалось подгрузить следующую страницу');
      }

      const existingIds = new Set(recipes.map((r) => r.id));
      const uniqueNew = data.recipes.filter((r) => !existingIds.has(r.id));

      set({
        recipes: [...recipes, ...uniqueNew],
        total: data.total,
        skip: skip + data.recipes.length,
        isLoadingMore: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Ошибка подгрузки данных',
        isLoadingMore: false,
      });
    }
  },

  addRecipe: async (formData) => {
    set({ isMutating: true, error: null });
    const result = await createRecipeAction(formData);
    if (!result.ok) {
      set({ error: result.error, isMutating: false });
      return false;
    }

    set((state) => {
      const maxId = state.recipes.reduce((max, r) => Math.max(max, r.id), result.data.id);
      const safeCreated = { ...result.data, id: maxId + 1 };
      return {
        recipes: [safeCreated, ...state.recipes],
        total: state.total + 1,
        isMutating: false,
      };
    });
    return true;
  },

  editRecipe: async (id, formData) => {
    set({ isMutating: true, error: null });
    const result = await updateRecipeAction(id, formData);
    if (!result.ok) {
      set({ error: result.error, isMutating: false });
      return false;
    }

    set((state) => ({
      recipes: state.recipes.map((item) => (item.id === id ? result.data : item)),
      isMutating: false,
    }));
    return true;
  },

  removeRecipe: async (id) => {
    set({ isMutating: true, error: null });
    const result = await deleteRecipeAction(id);
    if (!result.ok) {
      set({ error: result.error, isMutating: false });
      return false;
    }

    set((state) => ({
      recipes: state.recipes.filter((item) => item.id !== id),
      total: Math.max(0, state.total - 1),
      isMutating: false,
    }));
    return true;
  },

  clearError: () => set({ error: null }),
}));
