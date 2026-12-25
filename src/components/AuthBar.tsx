import Link from 'next/link';
import { auth, signOut } from '@/auth';

export async function AuthBar() {
  const session = await auth();

  return (
    <nav className="bg-white border-b border-slate-200 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="font-bold text-slate-900 hover:text-indigo-600">
          Книга рецептов (ЛР3)
        </Link>

        <div className="flex items-center gap-3">
          {session?.user ? (
            <>
              <div className="text-sm text-slate-700 flex items-center gap-2">
                <span>{session.user.name}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    session.user.role === 'admin'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {session.user.role}
                </span>
              </div>

              <form
                action={async () => {
                  'use server';
                  await signOut({ redirectTo: '/' });
                }}
              >
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg transition cursor-pointer"
                >
                  Выйти
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition"
            >
              Войти
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
