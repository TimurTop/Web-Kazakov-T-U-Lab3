import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { RecipeForm } from '../RecipeForm';

describe('RecipeForm', () => {
  it('4. Показывает сообщения об ошибках валидации Zod при отправке пустой формы', async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    render(
      <RecipeForm
        editingRecipe={null}
        onSave={handleSave}
        onCancel={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /добавить рецепт/i }));

    expect(
      await screen.findByText(/название блюда должно содержать минимум 3 символа/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/добавьте хотя бы один ингредиент/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/добавьте хотя бы один шаг приготовления/i)
    ).toBeInTheDocument();
    expect(handleSave).not.toHaveBeenCalled();
  });

  it('5. Проверяет правило предметной области: сложный рецепт (Hard) требует >= 20 минут приготовления', async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    render(
      <RecipeForm
        editingRecipe={null}
        onSave={handleSave}
        onCancel={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/название блюда/i), 'Говядина Веллингтон');
    await user.selectOptions(screen.getByLabelText(/сложность/i), 'Hard');

    const prepInput = screen.getByLabelText(/^подготовка/i);
    const cookInput = screen.getByLabelText(/^готовка/i);
    await user.clear(prepInput);
    await user.type(prepInput, '5');
    await user.clear(cookInput);
    await user.type(cookInput, '5');

    await user.type(screen.getByLabelText(/ингредиенты/i), 'Говядина, слоёное тесто');
    await user.type(screen.getByLabelText(/инструкция/i), 'Запечь в духовке');

    await user.click(screen.getByRole('button', { name: /добавить рецепт/i }));

    expect(
      await screen.findByText(/для сложного рецепта \(hard\) общее время приготовления должно быть не менее 20 минут/i)
    ).toBeInTheDocument();
    expect(handleSave).not.toHaveBeenCalled();
  });

  it('6. Вызывает обработчик onSave с валидированными данными при корректном заполнении', async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    render(
      <RecipeForm
        editingRecipe={null}
        onSave={handleSave}
        onCancel={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/название блюда/i), 'Греческий салат');
    await user.type(screen.getByLabelText(/ингредиенты/i), 'Помидоры, огурцы, фета');
    await user.type(screen.getByLabelText(/инструкция/i), 'Нарезать овощи и добавить сыр');

    await user.click(screen.getByRole('button', { name: /добавить рецепт/i }));

    expect(handleSave).toHaveBeenCalledTimes(1);
    expect(handleSave).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Греческий салат',
        ingredients: ['Помидоры', 'огурцы', 'фета'],
        instructions: ['Нарезать овощи и добавить сыр'],
      })
    );
  });
});
