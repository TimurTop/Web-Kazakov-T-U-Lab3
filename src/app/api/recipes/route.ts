import { NextRequest, NextResponse } from 'next/server';
import { recipesQuerySchema } from '@/schemas/recipeSchema';
import { fetchRecipesList } from '@/services/recipesService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsedQuery = recipesQuerySchema.safeParse({
      limit: searchParams.get('limit') ?? undefined,
      skip: searchParams.get('skip') ?? undefined,
      search: searchParams.get('search') ?? undefined,
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        { error: 'Некорректные параметры запроса', details: parsedQuery.error.flatten() },
        { status: 400 }
      );
    }

    const data = await fetchRecipesList(parsedQuery.data);
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Внутренняя ошибка сервера';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
