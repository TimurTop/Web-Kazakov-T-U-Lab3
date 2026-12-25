import { auth } from '@/auth';
import { fetchRecipesList } from '@/services/recipesService';
import { RecipesWorkspace } from '@/components/RecipesWorkspace';

export default async function HomePage() {
  const [initialData, session] = await Promise.all([
    fetchRecipesList({ limit: 6, skip: 0 }),
    auth(),
  ]);

  return (
    <main className="py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Книга рецептов (Вариант 4 — Recipes)
          </h1>
          <p className="text-sm text-slate-500">
            Данные загружаются из DummyJSON
          </p>
        </header>

        <RecipesWorkspace
          initialData={initialData}
          userRole={session?.user?.role ?? null}
        />
      </div>
    </main>
  );
}

