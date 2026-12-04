import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { SignJWT, jwtVerify, JWTPayload } from 'jose';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import AuthSession from '@/app/models/AuthSession';

export const AUTH_COOKIE_NAME = 'auth_token';
export const REFRESH_COOKIE_NAME = 'refresh_token';
export const ACCESS_TOKEN_SECONDS = 60 * 60 * 24;
export const REFRESH_TOKEN_DAYS = 70;
export const SESSION_LOG_DAYS = 90;

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

const secret = new TextEncoder().encode(JWT_SECRET);

export interface AuthPayload extends JWTPayload {
  sub: string;
  sid: string;
  role: 'user' | 'admin';
}

// Password hashing
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

// Password comparison
export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

// Generate JWT
export const generateToken = async (
  userId: string,
  role: 'user' | 'admin',
  sessionId: string,
): Promise<string> => {
  return new SignJWT({ role, sid: sessionId })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_SECONDS}s`)
    .sign(secret);
};

// Verify JWT
export const verifyToken = async (
  token: string,
): Promise<AuthPayload | null> => {
  let payload: JWTPayload;
  try {
    ({ payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    }));
  } catch {
    return null;
  }

  if (
    typeof payload.sub !== 'string' ||
    typeof payload.sid !== 'string' ||
    (payload.role !== 'user' && payload.role !== 'admin')
  ) {
    return null;
  }

  // Recheck account state so an admin block or role change revokes existing sessions.
  await connectDB();
  const [account, session] = await Promise.all([
    User.findById(payload.sub).select('role isActive'),
    AuthSession.findOne({
      _id: payload.sid,
      userId: payload.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).select('lastSeenAt accessExpiresAt'),
  ]);

  if (
    !account ||
    !account.isActive ||
    !session ||
    account.role !== payload.role
  ) {
    return null;
  }

  // Record useful activity without writing to MongoDB on every API request.
  const activityCutoff = new Date(Date.now() - 5 * 60 * 1000);
  if (session.lastSeenAt < activityCutoff) {
    void AuthSession.updateOne(
      { _id: session._id, revokedAt: null },
      { $set: { lastSeenAt: new Date() } },
    ).catch((error) => console.error('SESSION ACTIVITY UPDATE ERROR:', error));
  }

  return payload as AuthPayload;
};

const hashRefreshToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

// Store access and refresh tokens in separate HttpOnly cookies.
export const setAuthCookies = async (
  accessToken: string,
  refreshToken: string,
  refreshExpiresAt: Date,
): Promise<void> => {
  const cookieStore = await cookies();
  const refreshMaxAge = Math.max(
    0,
    Math.floor((refreshExpiresAt.getTime() - Date.now()) / 1000),
  );
  cookieStore.set(AUTH_COOKIE_NAME, accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TOKEN_SECONDS,
  });
  cookieStore.set(REFRESH_COOKIE_NAME, refreshToken, {
    ...cookieOptions,
    maxAge: refreshMaxAge,
  });
};

// Remove authentication cookie
export const removeAuthCookie = async (): Promise<void> => {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, '', { ...cookieOptions, maxAge: 0 });
  cookieStore.set(REFRESH_COOKIE_NAME, '', { ...cookieOptions, maxAge: 0 });
};

export const createAuthSession = async (
  user: {
    _id: { toString: () => string };
    name: string;
    email?: string;
    phone?: string;
    role: 'user' | 'admin';
    avatar?: string;
    lastLogin?: Date;
  },
  request: NextRequest,
  legacyMigrated = false,
) => {
  const now = new Date();
  const refreshExpiresAt = new Date(
    now.getTime() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  );
  const loginAt = legacyMigrated && user.lastLogin ? user.lastLogin : now;
  const deleteAt = new Date(
    loginAt.getTime() + SESSION_LOG_DAYS * 24 * 60 * 60 * 1000,
  );
  const refreshToken = randomBytes(48).toString('base64url');
  const forwardedFor = request.headers
    .get('x-forwarded-for')
    ?.split(',')[0]
    ?.trim();
  const ipAddress = forwardedFor || request.headers.get('x-real-ip') || '';
  const userAgent = request.headers.get('user-agent') || '';

  const session = await AuthSession.create({
    userId: user._id as unknown as import('mongoose').Types.ObjectId,
    refreshTokenHash: hashRefreshToken(refreshToken),
    userSnapshot: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    },
    ipAddress,
    userAgent,
    createdAt: loginAt,
    lastSeenAt: now,
    accessExpiresAt: new Date(now.getTime() + ACCESS_TOKEN_SECONDS * 1000),
    expiresAt: refreshExpiresAt,
    deleteAt,
    legacyMigrated,
  });

  const accessToken = await generateToken(
    user._id.toString(),
    user.role,
    session._id.toString(),
  );
  await setAuthCookies(accessToken, refreshToken, refreshExpiresAt);
  return session;
};

const migrateLegacySession = async (
  token: string,
  request?: NextRequest,
): Promise<AuthPayload | null> => {
  if (!request) return null;
  let payload: JWTPayload;
  try {
    ({ payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] }));
  } catch {
    return null;
  }

  // Previous access tokens had a user and role, but no session identifier.
  if (
    typeof payload.sub !== 'string' ||
    typeof payload.sid === 'string' ||
    (payload.role !== 'user' && payload.role !== 'admin')
  ) {
    return null;
  }

  await connectDB();
  const user = (await User.findById(payload.sub).select(
    'name email phone avatar role isActive lastLogin',
  )) as any;
  if (!user?.isActive || user.role !== payload.role) return null;
  const session = await createAuthSession(user, request, true);
  return {
    sub: user._id.toString(),
    role: user.role,
    sid: session._id.toString(),
  };
};

const refreshSession = async (
  refreshToken: string,
): Promise<AuthPayload | null> => {
  await connectDB();
  const now = new Date();
  const session = await AuthSession.findOne({
    refreshTokenHash: hashRefreshToken(refreshToken),
    revokedAt: null,
    expiresAt: { $gt: now },
  }).select('+refreshTokenHash userId expiresAt');

  if (!session) return null;
  const user = await User.findById(session.userId).select('role isActive');
  if (!user?.isActive) {
    await AuthSession.updateOne(
      { _id: session._id, revokedAt: null },
      {
        $set: {
          revokedAt: now,
          revokeReason: 'account_blocked',
          lastSeenAt: now,
        },
      },
    );
    return null;
  }

  const role = user.role as 'user' | 'admin';
  const accessToken = await generateToken(
    user._id.toString(),
    role,
    session._id.toString(),
  );
  await AuthSession.updateOne(
    { _id: session._id, revokedAt: null },
    {
      $set: {
        lastSeenAt: now,
        accessExpiresAt: new Date(now.getTime() + ACCESS_TOKEN_SECONDS * 1000),
        'userSnapshot.role': role,
      },
    },
  );
  await setAuthCookies(accessToken, refreshToken, session.expiresAt);
  return { sub: user._id.toString(), role, sid: session._id.toString() };
};

export const revokeCurrentSession = async (
  request: NextRequest,
): Promise<void> => {
  await connectDB();
  const accessToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;
  let sessionId: string | undefined;

  if (accessToken) {
    try {
      const { payload } = await jwtVerify(accessToken, secret, {
        algorithms: ['HS256'],
        clockTolerance: '70d',
      });
      if (typeof payload.sid === 'string') sessionId = payload.sid;
    } catch {
      // A refresh token can still identify the session when the access token expired.
    }
  }

  if (sessionId) {
    await AuthSession.updateOne(
      { _id: sessionId, revokedAt: null },
      {
        $set: { revokedAt: new Date(), revokeReason: 'signed_out' },
      },
    );
  } else if (refreshToken) {
    await AuthSession.updateOne(
      { refreshTokenHash: hashRefreshToken(refreshToken), revokedAt: null },
      {
        $set: { revokedAt: new Date(), revokeReason: 'signed_out' },
      },
    );
  }
};

// Get current authenticated user payload
export const getCurrentUser = async (): Promise<AuthPayload | null> => {
  const cookieStore = await cookies();

  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) return null;

  return verifyToken(token);
};

// Authenticate API request
export const authenticate = async (
  request?: NextRequest,
): Promise<AuthPayload | null> => {
  let token: string | undefined;
  let refreshToken: string | undefined;

  if (request) {
    token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  }

  if (token) {
    const auth = await verifyToken(token);
    if (auth) return auth;
    const migrated = await migrateLegacySession(token, request);
    if (migrated) return migrated;
  }

  return refreshToken ? refreshSession(refreshToken) : null;
};

// Role-based authorization
export const authorize = async (
  allowedRoles: Array<'user' | 'admin'>,
  request?: NextRequest,
): Promise<AuthPayload | null> => {
  const user = await authenticate(request);

  if (!user) return null;

  if (!allowedRoles.includes(user.role)) {
    return null;
  }

  return user;
};

// API response for unauthorized requests
export const unauthorizedResponse = (message = 'Authentication required.') => {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 },
  );
};

// API response for forbidden requests
export const forbiddenResponse = () => {
  return NextResponse.json(
    {
      success: false,
      message: 'You do not have permission to perform this action.',
    },
    { status: 403 },
  );
};
