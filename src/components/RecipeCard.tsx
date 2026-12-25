'use client';

import Link from 'next/link';
import type { Recipe, UserRole } from '@/types/recipe';

interface RecipeCardProps {
  recipe: Recipe;
  userRole?: UserRole | null;
  disabled?: boolean;
  onEdit: (recipe: Recipe) => void;
  onDelete: (id: number) => void;
}

export function RecipeCard({
  recipe,
  userRole = null,
  disabled = false,
  onEdit,
  onDelete,
}: RecipeCardProps) {
  const canEdit = userRole === 'user' || userRole === 'admin';
  const canDelete = userRole === 'admin';

  const difficultyBadge = {
    Easy: 'bg-emerald-100 text-emerald-800',
    Medium: 'bg-amber-100 text-amber-800',
    Hard: 'bg-rose-100 text-rose-800',
  }[recipe.difficulty];

  return (
    <article className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <Link href={`/recipes/${recipe.id}`} className="block group">
        <img
          src={recipe.image || 'https://placehold.co'}
          alt={recipe.name}
          className="w-full h-44 object-cover bg-slate-100 group-hover:opacity-90 transition"
        />
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Link
            href={`/recipes/${recipe.id}`}
            className="text-lg font-bold text-slate-800 hover:text-indigo-600 leading-snug transition"
          >
            {recipe.name}
          </Link>
          <span className="text-sm font-semibold text-amber-500 shrink-0">
            ★ {recipe.rating}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 text-xs mb-3">
          <span className={`px-2 py-0.5 rounded-full font-medium ${difficultyBadge}`}>
            {recipe.difficulty}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {recipe.cuisine}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
            ⏱ {recipe.prepTimeMinutes + recipe.cookTimeMinutes} мин
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
            🔥 {recipe.caloriesPerServing} ккал
          </span>
        </div>

        <div className="mb-3">
          <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
            Ингредиенты ({recipe.ingredients.length}):
          </p>
          <ul className="text-sm text-slate-600 list-disc list-inside space-y-0.5">
            {recipe.ingredients.slice(0, 4).map((item, idx) => (
              <li key={`${recipe.id}-ing-${idx}`} className="truncate">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap gap-2">

          {canEdit && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onEdit(recipe)}
              className="flex-1 py-1.5 px-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 disabled:opacity-50 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              Изменить
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onDelete(recipe.id)}
              className="py-1.5 px-3 bg-rose-50 text-rose-600 hover:bg-rose-100 disabled:opacity-50 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              Удалить
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
