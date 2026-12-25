'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRecipesStore } from '@/store/useRecipesStore';
import type {
  Recipe,
  RecipeFormData,
  RecipesApiResponse,
  UserRole,
} from '@/types/recipe';
import { RecipeCard } from './RecipeCard';
import { RecipeForm } from './RecipeForm';

interface RecipesWorkspaceProps {
  initialData: RecipesApiResponse;
  userRole: UserRole | null;
}

export function RecipesWorkspace({
  initialData,
  userRole,
}: RecipesWorkspaceProps) {
  const {
    recipes,
    total,
    isInitialized,
    isRefreshing,
    isLoadingMore,
    isMutating,
    error,
    hydrateInitialData,
    searchAndRefresh,
    loadMore,
    addRecipe,
    editRecipe,
    removeRecipe,
    clearError,
  } = useRecipesStore();

  const [inputQuery, setInputQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  const canCreateOrEdit = userRole === 'user' || userRole === 'admin';

  useEffect(() => {
    hydrateInitialData(initialData);
  }, [hydrateInitialData, initialData]);

  const displayedRecipes = isInitialized ? recipes : initialData.recipes;
  const displayedTotal = isInitialized ? total : initialData.total;
  const hasMore = displayedRecipes.length < displayedTotal;

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await searchAndRefresh(inputQuery);
  };

  const handleResetSearch = async () => {
    setInputQuery('');
    await searchAndRefresh('');
  };

  const handleSaveRecipe = async (formData: RecipeFormData) => {
    const ok = editingRecipe
      ? await editRecipe(editingRecipe.id, formData)
      : await addRecipe(formData);

    if (ok) {
      setIsFormOpen(false);
      setEditingRecipe(null);
    }
  };

  const handleStartEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 max-w-lg">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Поиск по API (например: Pizza, Chicken, Pasta)..."
            className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            disabled={isRefreshing}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition cursor-pointer"
          >
            Найти
          </button>
          {inputQuery && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm rounded-lg transition cursor-pointer"
            >
              Сброс
            </button>
          )}
        </form>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isRefreshing}
            onClick={() => searchAndRefresh(inputQuery)}
            className="px-3 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm rounded-lg transition cursor-pointer"
          >
            ↻ Обновить
          </button>

          {canCreateOrEdit ? (
            !isFormOpen && (
              <>
                <Link
                  href="/recipes/new"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
                >
                  + Добавить рецепт
                </Link>
              </>
            )
          ) : (
            <span className="text-xs text-slate-500 bg-slate-100 px-3 py-2 rounded-lg">
              Войдите, чтобы добавлять и редактировать рецепты
            </span>
          )}
        </div>
      </div>

      {isRefreshing && (
        <div className="mb-4 px-4 py-2.5 bg-sky-50 border border-sky-200 text-sky-800 rounded-lg text-sm flex items-center gap-2">
          <span className="inline-block w-4 h-4 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
          Обновление списка рецептов с сервера...
        </div>
      )}

      {isMutating && (
        <div className="mb-4 px-4 py-2.5 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-lg text-sm flex items-center gap-2">
          <span className="inline-block w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          Проверка прав доступа и сохранение через Server Action...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center justify-between gap-4"
        >
          <p className="text-sm font-medium">{error}</p>
          <button
            type="button"
            onClick={clearError}
            className="px-3 py-1 bg-rose-100 hover:bg-rose-200 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Закрыть
          </button>
        </div>
      )}

      {isFormOpen && canCreateOrEdit && (
        <RecipeForm
          editingRecipe={editingRecipe}
          isSubmitting={isMutating}
          onSave={handleSaveRecipe}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingRecipe(null);
          }}
        />
      )}

      {displayedRecipes.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-lg font-medium text-slate-700 mb-1">
            По вашему запросу рецептов не найдено
          </p>
          <p className="text-sm text-slate-500 mb-4">
            Попробуйте изменить поисковый запрос или сбросить фильтр.
          </p>
          {inputQuery && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 cursor-pointer"
            >
              Показать все рецепты
            </button>
          )}
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${
              isRefreshing ? 'opacity-60' : 'opacity-100'
            }`}
          >
            {displayedRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                userRole={userRole}
                disabled={isMutating}
                onEdit={handleStartEdit}
                onDelete={removeRecipe}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <p className="text-xs text-slate-500">
              Показано {displayedRecipes.length} из {displayedTotal} рецептов
            </p>

            {hasMore ? (
              <button
                type="button"
                disabled={isLoadingMore}
                onClick={loadMore}
                className="px-6 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-sm font-medium rounded-xl shadow-sm transition cursor-pointer flex items-center gap-2"
              >
                {isLoadingMore && (
                  <span className="inline-block w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                )}
                {isLoadingMore ? 'Загрузка следующей части...' : 'Загрузить ещё'}
              </button>
            ) : (
              <p className="text-sm text-slate-400 font-medium">
                Все доступные рецепты загружены
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
