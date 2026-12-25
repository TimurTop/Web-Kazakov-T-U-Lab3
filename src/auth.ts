import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { loginSchema } from '@/schemas/recipeSchema';
import type { UserRole } from '@/types/recipe';

declare module 'next-auth' {
  interface User {
    role: UserRole;
  }
  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession['user'];
  }
}

// Демо-пользователи с двумя ролями (user и admin)
const DEMO_USERS = [
  {
    id: '1',
    name: 'Пользователь 1',
    username: 'user',
    password: 'user123',
    role: 'user' as UserRole,
  },
  {
    id: '2',
    name: 'Администратор 1',
    username: 'admin',
    password: 'admin123',
    role: 'admin' as UserRole,
  },
];

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: 'Логин', type: 'text' },
        password: { label: 'Пароль', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const found = DEMO_USERS.find(
          (u) =>
            u.username === parsed.data.username &&
            u.password === parsed.data.password
        );

        if (!found) return null;

        return {
          id: found.id,
          name: found.name,
          role: found.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? '');
        session.user.role = (token.role as UserRole) ?? 'user';
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
});
