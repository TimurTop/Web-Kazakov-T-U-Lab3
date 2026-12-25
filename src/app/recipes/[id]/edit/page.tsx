import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { fetchRecipeById } from '@/services/recipesService';
import { EditRecipeClient } from './EditRecipeClient';

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRecipePage({ params }: EditPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const { id } = await params;
  const recipe = await fetchRecipeById(id);
  if (!recipe) {
    notFound();
  }

  return (
    <main className="py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <EditRecipeClient recipe={recipe} />
      </div>
    </main>
  );
}
