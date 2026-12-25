import 'server-only';
import {
  recipeSchema,
  recipesApiResponseSchema,
  type Recipe,
  type RecipeFormData,
  type RecipesApiResponse,
} from '@/schemas/recipeSchema';

const BASE_URL = ['https://dummyjson.com', 'recipes'].join('/');

export async function fetchRecipesList(params: {
  limit?: number;
  skip?: number;
  search?: string;
}): Promise<RecipesApiResponse> {
  const limit = params.limit ?? 6;
  const skip = params.skip ?? 0;
  const search = params.search?.trim() ?? '';

  const url = search
    ? `${BASE_URL}/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`
    : `${BASE_URL}?limit=${limit}&skip=${skip}`;

  const res = await fetch(url, {
    next: { revalidate: 60, tags: ['recipes'] },
  });

  if (!res.ok) {
    throw new Error(`Ошибка загрузки списка рецептов: ${res.status}`);
  }

  const rawData = await res.json();
  // Проверка внешней границы через Zod
  const parsed = recipesApiResponseSchema.safeParse(rawData);
  if (!parsed.success) {
    throw new Error('Некорректный формат данных от внешнего API');
  }

  return parsed.data;
}

export async function fetchRecipeById(id: string): Promise<Recipe | null> {
  const res = await fetch(`${BASE_URL}/${encodeURIComponent(id)}`, {
    next: { revalidate: 60, tags: [`recipe-${id}`] },
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Ошибка загрузки рецепта #${id}: ${res.status}`);
  }

  const rawData = await res.json();
  const parsed = recipeSchema.safeParse(rawData);
  if (!parsed.success) {
    throw new Error('Некорректный формат данных рецепта от API');
  }

  return parsed.data;
}

export async function createRecipeOnApi(data: RecipeFormData): Promise<Recipe> {
  const res = await fetch(`${BASE_URL}/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error('Не удалось создать рецепт на сервере');
  }

  const created = await res.json();
  return {
    ...data,
    id: typeof created.id === 'number' ? created.id : Date.now(),
  };
}

export async function updateRecipeOnApi(
  id: number,
  data: RecipeFormData
): Promise<Recipe> {
  if (id > 50) return { ...data, id };

  const res = await fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error(`Не удалось обновить рецепт #${id}`);
  }

  return { ...data, id };
}

export async function deleteRecipeOnApi(
  id: number
): Promise<{ id: number; isDeleted: boolean }> {
  if (id > 50) return { id, isDeleted: true };

  const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    throw new Error(`Не удалось удалить рецепт #${id}`);
  }

  return { id, isDeleted: true };
}
