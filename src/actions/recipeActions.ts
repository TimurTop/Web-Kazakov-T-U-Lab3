'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { recipeFormSchema, type Recipe, type RecipeFormData } from '@/schemas/recipeSchema';
import {
  createRecipeOnApi,
  deleteRecipeOnApi,
  updateRecipeOnApi,
} from '@/services/recipesService';

export type ActionResult<T> =
  | { ok: true; data: T }

  | { ok: false; status: 400 | 401 | 403 | 500; error: string };

export async function createRecipeAction(
  rawData: unknown
): Promise<ActionResult<Recipe>> {
  const session = await auth();
  if (!session?.user) {
    return {
      ok: false,
      status: 401,
      error: '401 Unauthorized: Необходимо войти в систему для создания рецепта',
    };
  }

  const parsed = recipeFormSchema.safeParse(rawData);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Ошибка валидации данных';
    return { ok: false, status: 400, error: firstIssue };
  }

  try {
    const created = await createRecipeOnApi(parsed.data);
    revalidatePath('/');
    return { ok: true, data: created };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: err instanceof Error ? err.message : 'Ошибка сервера',
    };
  }
}

export async function updateRecipeAction(
  id: number,
  rawData: unknown
): Promise<ActionResult<Recipe>> {
  const session = await auth();
  if (!session?.user) {
    return {
      ok: false,
      status: 401,
      error: '401 Unauthorized: Необходимо войти в систему для изменения рецепта',
    };
  }

  const parsed = recipeFormSchema.safeParse(rawData);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Ошибка валидации данных';
    return { ok: false, status: 400, error: firstIssue };
  }

  try {
    const updated = await updateRecipeOnApi(id, parsed.data);
    revalidatePath('/');
    revalidatePath(`/recipes/${id}`);
    return { ok: true, data: updated };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: err instanceof Error ? err.message : 'Ошибка сервера',
    };
  }
}

export async function deleteRecipeAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  const session = await auth();
  if (!session?.user) {
    return {
      ok: false,
      status: 401,
      error: '401 Unauthorized: Требуется авторизация',
    };
  }

  // Строгая проверка роли администратора на сервере
  if (session.user.role !== 'admin') {
    return {
      ok: false,
      status: 403,
      error: '403 Forbidden: Удаление рецептов доступно только администратору',
    };
  }

  try {
    await deleteRecipeOnApi(id);
    revalidatePath('/');
    return { ok: true, data: { id } };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      error: err instanceof Error ? err.message : 'Ошибка сервера',
    };
  }
}
