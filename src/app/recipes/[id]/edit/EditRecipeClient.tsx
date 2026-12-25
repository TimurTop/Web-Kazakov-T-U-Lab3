'use client';

import { useRouter } from 'next/navigation';
import { RecipeForm } from '@/components/RecipeForm';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Recipe, RecipeFormData } from '@/types/recipe';

export function EditRecipeClient({ recipe }: { recipe: Recipe }) {
  const router = useRouter();
  const { editRecipe, isMutating, error } = useRecipesStore();

  const handleSave = async (data: RecipeFormData) => {
    const ok = await editRecipe(recipe.id, data);
    if (ok) {
      router.push(`/recipes/${recipe.id}`);
    }
  };

  return (
    <>
      {error && (
        <div role="alert" className="mb-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm">
          {error}
        </div>
      )}
      <RecipeForm
        editingRecipe={recipe}
        isSubmitting={isMutating}
        onSave={handleSave}
        onCancel={() => router.push('/')}
      />
    </>
  );
}
