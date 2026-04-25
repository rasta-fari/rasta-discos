import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const { pathname } = req.nextUrl;

  // Public routes — always accessible
  if (pathname.startsWith('/login') || pathname.startsWith('/api/auth')) {
    return res;
  }

  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  // Not logged in at all
  if (!session.uid) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Logged in but TOTP not yet verified — send to TOTP step
  if (!session.totpVerified && !pathname.startsWith('/login/totp')) {
    return NextResponse.redirect(new URL('/login/totp', req.url));
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|fonts).*)'],
};
