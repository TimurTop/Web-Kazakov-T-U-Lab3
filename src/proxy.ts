import { NextResponse } from 'next/server';
import { auth } from '@/auth';

export const proxy = auth((req) => {
  const isAuthenticated = Boolean(req.auth?.user);
  const { pathname } = req.nextUrl;

  const isProtectedPath =
    pathname.startsWith('/recipes/new') || pathname.endsWith('/edit');

  if (isProtectedPath && !isAuthenticated) {
    const loginUrl = new URL('/login', req.nextUrl.origin);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/recipes/new', '/recipes/:path*/edit'],
};
