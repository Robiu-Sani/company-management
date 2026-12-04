import { NextRequest, NextResponse } from 'next/server';

import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';

import {
  comparePassword,
  createAuthSession,
  removeAuthCookie,
  revokeCurrentSession,
  authenticate,
} from '@/app/utils/auth';

// GET: Current authenticated user
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const auth = await authenticate(request);

    if (!auth) {
      await removeAuthCookie();
      return NextResponse.json(
        { success: false, message: 'Not authenticated.' },
        { status: 401 },
      );
    }

    const user = await User.findById(auth.sub).select('-password');

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account unavailable.' },
        { status: 401 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Authenticated successfully.',
      data: {
        ...user.toObject(),
        sessionId: auth.sid,
        isEmployee: user.isEmployee ?? false,
        isEmployeeApproved: user.isEmployeeApproved ?? false,
      },
    });
  } catch (error) {
    console.error('AUTH GET ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Authentication failed.' },
      { status: 500 },
    );
  }
}

// POST: Login
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const identifier =
      typeof body.identifier === 'string' ? body.identifier.trim() : '';

    const password = body.password;

    if (!identifier || typeof password !== 'string' || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email/phone and password are required.',
        },
        { status: 400 },
      );
    }

    const isEmail = identifier.includes('@');

    const normalizedIdentifier = isEmail
      ? identifier.toLowerCase()
      : identifier.replace(/[\s-]/g, '');

    const user = await User.findOne({
      [isEmail ? 'email' : 'phone']: normalizedIdentifier,
    }).select('+password');

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid credentials.',
        },
        { status: 401 },
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: 'Your account is inactive.',
        },
        { status: 403 },
      );
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid credentials.',
        },
        { status: 401 },
      );
    }

    user.lastLogin = new Date();
    await user.save();

    // A new sign-in in this browser replaces the session already held in its cookies.
    await revokeCurrentSession(request);
    await createAuthSession(user, request);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _password, __v: _version, ...userData } = user.toObject();

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      data: {
        ...userData,
        isEmployee: userData.isEmployee ?? false,
        isEmployeeApproved: userData.isEmployeeApproved ?? false,
      },
    });
  } catch (error) {
    console.error('LOGIN ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Login failed.' },
      { status: 500 },
    );
  }
}

// DELETE: Logout
export async function DELETE(request: NextRequest) {
  try {
    await revokeCurrentSession(request);
    await removeAuthCookie();

    return NextResponse.json({
      success: true,
      message: 'Logout successful.',
    });
  } catch (error) {
    console.error('LOGOUT ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Logout failed.' },
      { status: 500 },
    );
  }
}
