import { apiOrigin } from '@/lib/api-origin';
import { NextResponse, type NextRequest } from 'next/server';
export async function proxy(req: NextRequest) {
  const key = process.env.NODE_ENV === 'production' ? '__Host-dashboard' : 'dashboard';
  const session = req.cookies.get(key)?.value;
  if (session) {
    const res = await fetch(apiOrigin + '/api/auth/me', {
      headers: { cookie: key + '=' + encodeURIComponent(session) },
      cache: 'no-store'
    });
    if (res.ok) return NextResponse.next();
  }
  return NextResponse.redirect(new URL('/auth/sign-in', req.url));
}
export const config = { matcher: ['/dashboard/:path*'] };
