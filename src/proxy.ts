import { NextResponse, type NextRequest } from 'next/server';
export async function proxy(req: NextRequest) {
  const key = process.env.NODE_ENV === 'production' ? '__Host-dashboard' : 'dashboard';
  const session = req.cookies.get(key)?.value;
  if (session) {
    const res = await fetch('http://127.0.0.1:' + (process.env.API_PORT || 4000) + '/api/auth/me', {
      headers: { cookie: key + '=' + encodeURIComponent(session) },
      cache: 'no-store'
    });
    if (res.ok) return NextResponse.next();
  }
  return NextResponse.redirect(new URL('/auth/sign-in', req.url));
}
export const config = { matcher: ['/dashboard/:path*'] };
