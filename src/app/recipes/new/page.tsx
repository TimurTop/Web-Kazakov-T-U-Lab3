'use client';

import { useRouter } from 'next/navigation';
import { RecipeForm } from '@/components/RecipeForm';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { RecipeFormData } from '@/types/recipe';

export default function NewRecipePage() {
  const router = useRouter();
  const { addRecipe, isMutating, error } = useRecipesStore();

  const handleSave = async (data: RecipeFormData) => {
    const ok = await addRecipe(data);
    if (ok) {
      router.push('/');
    }
  };

  return (
    <main className="py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {error && (
          <div role="alert" className="mb-4 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm">
            {error}
          </div>
        )}
        <RecipeForm
          editingRecipe={null}
          isSubmitting={isMutating}
          onSave={handleSave}
          onCancel={() => router.push('/')}
        />
      </div>
    </main>
  );
}
