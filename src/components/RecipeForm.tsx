'use client';

import { useState, useEffect } from 'react';
import { recipeFormSchema, type Recipe, type RecipeFormData } from '@/schemas/recipeSchema';

interface RecipeFormProps {
  editingRecipe: Recipe | null;
  isSubmitting?: boolean;
  onSave: (data: RecipeFormData) => Promise<void> | void;
  onCancel: () => void;
}

type FieldErrors = Partial<Record<keyof RecipeFormData, string>>;

const DEFAULT_IMAGE = ['https://dummyjson.com', 'recipe-images', '1.webp'].join('/');

const EMPTY_FORM: RecipeFormData = {
  name: '',
  cuisine: 'Italian',
  difficulty: 'Easy',
  prepTimeMinutes: 15,
  cookTimeMinutes: 20,
  caloriesPerServing: 300,
  rating: 4.5,
  image: DEFAULT_IMAGE,
  ingredients: [],
  instructions: [],
};

export function RecipeForm({
  editingRecipe,
  isSubmitting = false,
  onSave,
  onCancel,
}: RecipeFormProps) {
  const [form, setForm] = useState<RecipeFormData>(EMPTY_FORM);
  const [ingredientsText, setIngredientsText] = useState('');
  const [instructionsText, setInstructionsText] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (editingRecipe) {
      const { id, ...rest } = editingRecipe;
      setForm(rest);
      setIngredientsText(editingRecipe.ingredients.join(', '));
      setInstructionsText(editingRecipe.instructions.join('\n'));
    } else {
      setForm(EMPTY_FORM);
      setIngredientsText('');
      setInstructionsText('');
    }
    setErrors({});
  }, [editingRecipe]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const candidate = {
      ...form,
      ingredients: ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      instructions: instructionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const parsed = recipeFormSchema.safeParse(candidate);

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof RecipeFormData | undefined;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    await onSave(parsed.data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8"
    >
      <h2 className="text-xl font-bold text-slate-800 mb-4">
        {editingRecipe ? `Редактирование: ${editingRecipe.name}` : 'Новый рецепт'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="recipe-name" className="block text-sm font-medium text-slate-700 mb-1">
            Название блюда *
          </label>
          <input
            id="recipe-name"
            type="text"
            disabled={isSubmitting}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Например: Pasta Carbonara"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          {errors.name && (
            <p role="alert" className="text-xs text-rose-600 mt-1">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="recipe-cuisine" className="block text-sm font-medium text-slate-700 mb-1">
            Кухня *
          </label>
          <input
            id="recipe-cuisine"
            type="text"
            disabled={isSubmitting}
            value={form.cuisine}
            onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
            placeholder="Italian, Asian, Russian..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          {errors.cuisine && (
            <p role="alert" className="text-xs text-rose-600 mt-1">
              {errors.cuisine}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="recipe-difficulty" className="block text-sm font-medium text-slate-700 mb-1">
            Сложность
          </label>
          <select
            id="recipe-difficulty"
            disabled={isSubmitting}
            value={form.difficulty}
            onChange={(e) =>
              setForm({ ...form, difficulty: e.target.value as Recipe['difficulty'] })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="Easy">Лёгкий (Easy)</option>
            <option value="Medium">Средний (Medium)</option>
            <option value="Hard">Сложный (Hard)</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="recipe-prep" className="block text-xs font-medium text-slate-700 mb-1">
              Подготовка (мин)
            </label>
            <input
              id="recipe-prep"
              type="number"
              disabled={isSubmitting}
              value={form.prepTimeMinutes}
              onChange={(e) =>
                setForm({ ...form, prepTimeMinutes: Number(e.target.value) })
              }
              className="w-full px-2 py-2 border border-slate-300 rounded-lg text-sm"
            />
            {errors.prepTimeMinutes && (
              <p role="alert" className="text-xs text-rose-600 mt-1">
                {errors.prepTimeMinutes}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="recipe-cook" className="block text-xs font-medium text-slate-700 mb-1">
              Готовка (мин)
            </label>
            <input
              id="recipe-cook"
              type="number"
              disabled={isSubmitting}
              value={form.cookTimeMinutes}
              onChange={(e) =>
                setForm({ ...form, cookTimeMinutes: Number(e.target.value) })
              }
              className="w-full px-2 py-2 border border-slate-300 rounded-lg text-sm"
            />
            {errors.cookTimeMinutes && (
              <p role="alert" className="text-xs text-rose-600 mt-1">
                {errors.cookTimeMinutes}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="recipe-calories" className="block text-xs font-medium text-slate-700 mb-1">
              Калории
            </label>
            <input
              id="recipe-calories"
              type="number"
              disabled={isSubmitting}
              value={form.caloriesPerServing}
              onChange={(e) =>
                setForm({ ...form, caloriesPerServing: Number(e.target.value) })
              }
              className="w-full px-2 py-2 border border-slate-300 rounded-lg text-sm"
            />
            {errors.caloriesPerServing && (
              <p role="alert" className="text-xs text-rose-600 mt-1">
                {errors.caloriesPerServing}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="recipe-ingredients" className="block text-sm font-medium text-slate-700 mb-1">
            Ингредиенты (через запятую) *
          </label>
          <textarea
            id="recipe-ingredients"
            rows={2}
            disabled={isSubmitting}
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            placeholder="Мука, яйца, молоко, соль"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          {errors.ingredients && (
            <p role="alert" className="text-xs text-rose-600 mt-1">
              {errors.ingredients}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="recipe-instructions" className="block text-sm font-medium text-slate-700 mb-1">
            Инструкция (каждый шаг с новой строки) *
          </label>
          <textarea
            id="recipe-instructions"
            rows={2}
            disabled={isSubmitting}
            value={instructionsText}
            onChange={(e) => setInstructionsText(e.target.value)}
            placeholder="Смешать ингредиенты&#10;Выпекать 20 минут"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          {errors.instructions && (
            <p role="alert" className="text-xs text-rose-600 mt-1">
              {errors.instructions}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium rounded-lg transition cursor-pointer"
        >
          {isSubmitting
            ? 'Сохранение...'
            : editingRecipe
            ? 'Сохранить изменения'
            : 'Добавить рецепт'}
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onCancel}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition cursor-pointer"
        >
          Отмена
        </button>
      </div>
    </form>
  );
}
