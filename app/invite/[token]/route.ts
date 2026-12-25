import { NextResponse, type NextRequest } from 'next/server';

/** Remembers the invite through sign-in, and gets it out of the address bar. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const response = NextResponse.redirect(new URL('/welcome', request.url));
  if (/^[\w-]{43}$/.test(token)) {
    response.cookies.set('invite', token, {
      path: '/', httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60,
    });
  }
  return response;
}
