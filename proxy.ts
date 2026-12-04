import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const AUTH_COOKIE_NAME = 'auth_token';
const API_REQUEST_LIMIT = 3;
const API_WINDOW_MS = 1_000;
const apiRequestBuckets = new Map<string, { windowStartedAt: number; count: number }>();
let apiRequestCount = 0;

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

const secret = new TextEncoder().encode(JWT_SECRET);

type UserRole = 'user' | 'admin';

interface AuthPayload {
  sub: string;
  sid?: string;
  role: UserRole;
}

async function verifyAuthToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });

    if (
      typeof payload.sub !== 'string' ||
      (payload.role !== 'admin' && payload.role !== 'user')
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      sid: typeof payload.sid === 'string' ? payload.sid : undefined,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    const now = Date.now();
    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientAddress =
      request.headers.get('x-real-ip')?.trim() ||
      forwardedFor?.split(',')[0]?.trim() ||
      'unknown';
    const apiRoute = pathname.replace(/\/[a-f\d]{24}(?=\/|$)/gi, '/:id');
    const bucketKey = `${clientAddress}:${apiRoute}`;
    const bucket = apiRequestBuckets.get(bucketKey);

    if (!bucket || now - bucket.windowStartedAt >= API_WINDOW_MS) {
      apiRequestBuckets.set(bucketKey, { windowStartedAt: now, count: 1 });
    } else if (bucket.count >= API_REQUEST_LIMIT) {
      const retryAfter = Math.max(
        1,
        Math.ceil((API_WINDOW_MS - (now - bucket.windowStartedAt)) / 1_000),
      );
      return NextResponse.json(
        {
          success: false,
          message: 'Too many requests. Please try again in a moment.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfter),
            'X-RateLimit-Limit': String(API_REQUEST_LIMIT),
            'X-RateLimit-Remaining': '0',
          },
        },
      );
    } else {
      bucket.count += 1;
    }

    // Remove expired entries periodically so inactive clients do not accumulate.
    apiRequestCount += 1;
    if (apiRequestCount % 256 === 0) {
      for (const [key, entry] of apiRequestBuckets) {
        if (now - entry.windowStartedAt >= API_WINDOW_MS) {
          apiRequestBuckets.delete(key);
        }
      }
    }
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  // Route groups
  const isLoginPage = pathname === '/login' || pathname.startsWith('/login/');

  const isDashboardRoute =
    pathname === '/dashboard' || pathname.startsWith('/dashboard/');

  const isProfileRoute =
    pathname === '/profile' || pathname.startsWith('/profile/');

  const isPrivateRoute = isDashboardRoute || isProfileRoute;

  // Guest user
  if (!token) {
    if (isPrivateRoute) {
      const loginUrl = new URL('/login', request.url);

      loginUrl.searchParams.set('next', pathname + search);

      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // Verify JWT
  const authUser = await verifyAuthToken(token);

  // Invalid or expired token
  if (!authUser) {
    const response = isPrivateRoute
      ? NextResponse.redirect(
          new URL(
            `/login?next=${encodeURIComponent(pathname + search)}`,
            request.url,
          ),
        )
      : NextResponse.next();

    response.cookies.delete(AUTH_COOKIE_NAME);

    return response;
  }

  const { role } = authUser;
  // The login page verifies active sessions itself so revoked sessions can sign in again.
  if (isLoginPage) return NextResponse.next();

  // Admin-only route group
  if (isDashboardRoute && role !== 'admin') {
    return NextResponse.redirect(new URL('/profile', request.url));
  }

  // User-only route group
  if (isProfileRoute && role !== 'user') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/api/:path*',
    '/login/:path*',
    '/dashboard/:path*',
    '/profile/:path*',
  ],
};
