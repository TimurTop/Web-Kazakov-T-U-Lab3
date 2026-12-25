import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { RecipeCard } from '../RecipeCard';
import type { Recipe } from '@/types/recipe';

const MOCK_RECIPE: Recipe = {
  id: 10,
  name: 'Паста Карбонара',
  ingredients: ['Спагетти', 'Бекон', 'Сыр Пармезан', 'Яйца'],
  instructions: ['Отварить пасту', 'Обжарить бекон', 'Смешать с соусом'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  difficulty: 'Medium',
  cuisine: 'Italian',
  caloriesPerServing: 450,
  rating: 4.8,
  image: 'https://dummyjson.com',
};

describe('RecipeCard', () => {
  it('1. Отображает переданные данные рецепта (название, кухню, калории, рейтинг и ингредиенты)', () => {
    render(
      <RecipeCard
        recipe={MOCK_RECIPE}
        userRole="user"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Паста Карбонара')).toBeInTheDocument();
    expect(screen.getByText('Italian')).toBeInTheDocument();
    expect(screen.getByText(/450 ккал/i)).toBeInTheDocument();
    expect(screen.getByText(/4.8/)).toBeInTheDocument();
    expect(screen.getByText('Спагетти')).toBeInTheDocument();
  });

  it('2. Обычный пользователь (role="user") видит кнопку изменения, но НЕ видит кнопку удаления', () => {
    render(
      <RecipeCard
        recipe={MOCK_RECIPE}
        userRole="user"
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /изменить/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /удалить/i })).not.toBeInTheDocument();
  });

  it('3. Администратор (role="admin") видит кнопку удаления и может её вызвать', async () => {
    const user = userEvent.setup();
    const handleDelete = vi.fn();

    render(
      <RecipeCard
        recipe={MOCK_RECIPE}
        userRole="admin"
        onEdit={vi.fn()}
        onDelete={handleDelete}
      />
    );

    const deleteButton = screen.getByRole('button', { name: /удалить/i });
    expect(deleteButton).toBeInTheDocument();

    await user.click(deleteButton);
    expect(handleDelete).toHaveBeenCalledTimes(1);
    expect(handleDelete).toHaveBeenCalledWith(10);
  });
});
