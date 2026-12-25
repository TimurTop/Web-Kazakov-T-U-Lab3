import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchRecipeById } from '@/services/recipesService';

interface RecipePageProps {
  params: Promise<{ id: string }>;
}

export default async function RecipeDetailPage({ params }: RecipePageProps) {
  const { id } = await params;
  const recipe = await fetchRecipeById(id);

  if (!recipe) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800 mb-6"
        >
          ← Назад к списку рецептов
        </Link>

        <article className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <img
            src={recipe.image || 'https://placehold.co'}
            alt={recipe.name}
            className="w-full h-72 object-cover bg-slate-100"
          />

          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {recipe.name}
              </h1>
              <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold">
                ★ {recipe.rating}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-xs mb-6">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                Сложность: {recipe.difficulty}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                Кухня: {recipe.cuisine}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                Подготовка: {recipe.prepTimeMinutes} мин
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                Готовка: {recipe.cookTimeMinutes} мин
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                Калорийность: {recipe.caloriesPerServing} ккал
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-3">
                  Ингредиенты
                </h2>
                <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700">
                  {recipe.ingredients.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-3">
                  Инструкция
                </h2>
                <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
                  {recipe.instructions.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
