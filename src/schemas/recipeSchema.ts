import { z } from 'zod';

export const difficultyEnum = z.enum(['Easy', 'Medium', 'Hard']);

// Схема валидации данных формы создания и редактирования рецепта
export const recipeFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, 'Название блюда должно содержать минимум 3 символа')
      .max(100, 'Название блюда не должно превышать 100 символов'),
    cuisine: z
      .string()
      .trim()
      .min(2, 'Укажите национальную кухню (минимум 2 символа)'),
    difficulty: difficultyEnum,
    prepTimeMinutes: z
      .number('Введите число')
      .int('Время должно быть целым числом')
      .min(1, 'Время подготовки должно быть не меньше 1 минуты')
      .max(600, 'Слишком большое время подготовки'),
    cookTimeMinutes: z
      .number('Введите число')
      .int('Время должно быть целым числом')
      .min(0, 'Время готовки не может быть отрицательным')
      .max(1440, 'Слишком большое время готовки'),
    caloriesPerServing: z
      .number('Введите число')
      .min(1, 'Калорийность должна быть больше 0 ккал')
      .max(5000, 'Укажите реальную калорийность порции'),
    rating: z.number().min(0).max(5).default(4.5),
    image: z
      .string()
      .trim()
      .url('Укажите корректный URL изображения'),
    ingredients: z
      .array(z.string().trim().min(1))
      .min(1, 'Добавьте хотя бы один ингредиент'),
    instructions: z
      .array(z.string().trim().min(3, 'Шаг инструкции слишком короткий'))
      .min(1, 'Добавьте хотя бы один шаг приготовления'),
  })
  // Специфичное правило предметной области (Recipes):
  .refine(
    (data) =>
      data.difficulty !== 'Hard' ||
      data.prepTimeMinutes + data.cookTimeMinutes >= 20,
    {
      message:
        'Для сложного рецепта (Hard) общее время приготовления должно быть не менее 20 минут',
      path: ['cookTimeMinutes'],
    }
  );

// Внешняя граница 1: схема объекта рецепта из DummyJSON API
export const recipeSchema = z.object({
  id: z.number(),
  name: z.string(),
  ingredients: z.array(z.string()),
  instructions: z.array(z.string()),
  prepTimeMinutes: z.number(),
  cookTimeMinutes: z.number(),
  difficulty: difficultyEnum,
  cuisine: z.string(),
  caloriesPerServing: z.number(),
  rating: z.number(),
  image: z.string(),
});

export const recipesApiResponseSchema = z.object({
  recipes: z.array(recipeSchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});

// Внешняя граница 2: query-параметры в Route Handler (/api/recipes)
export const recipesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(6),
  skip: z.coerce.number().int().min(0).default(0),
  search: z.string().max(100).default(''),
});

// Схема формы входа
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Введите логин'),
  password: z.string().min(1, 'Введите пароль'),
});

// Вывод TypeScript-типов через z.infer
export type Recipe = z.infer<typeof recipeSchema>;
export type RecipeFormData = z.infer<typeof recipeFormSchema>;
export type RecipesApiResponse = z.infer<typeof recipesApiResponseSchema>;
