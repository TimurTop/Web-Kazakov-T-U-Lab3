'use client';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-rose-200 shadow-sm text-center">
        <h2 className="text-xl font-bold text-rose-700 mb-2">
          Произошла ошибка при загрузке
        </h2>
        <p className="text-sm text-slate-600 mb-5">
          {error.message || 'Не удалось получить данные с сервера DummyJSON.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
        >
          Попробовать снова
        </button>
      </div>
    </main>
  );
}
