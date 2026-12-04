import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { authenticate, hashPassword } from '@/app/utils/auth';

async function requireAdmin(request: NextRequest) {
  const auth = await authenticate(request);
  if (!auth) return null;
  const admin = await User.findById(auth.sub).select('role isActive');
  return admin?.isActive && admin.role === 'admin' ? admin : null;
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      );
    }

    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone =
      typeof body.phone === 'string' ? body.phone.replace(/[\s-]/g, '') : '';
    const username =
      typeof body.username === 'string'
        ? body.username.trim().toLowerCase()
        : '';
    const password = body.password;

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { success: false, message: 'Name must be 2 to 100 characters.' },
        { status: 400 },
      );
    }
    if (!email && !phone) {
      return NextResponse.json(
        { success: false, message: 'Add an email address or phone number.' },
        { status: 400 },
      );
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid email address.' },
        { status: 400 },
      );
    }
    if (phone && !/^\+?[0-9]{7,15}$/.test(phone)) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid phone number.' },
        { status: 400 },
      );
    }
    if (username && !/^[a-z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Username must be 3–30 letters, numbers, or underscores.',
        },
        { status: 400 },
      );
    }
    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { success: false, message: 'Password must be 8–128 characters.' },
        { status: 400 },
      );
    }

    const role =
      body.role === 'admin'
        ? 'admin'
        : body.role === undefined || body.role === 'user'
          ? 'user'
          : null;
    if (!role)
      return NextResponse.json(
        { success: false, message: 'Invalid role.' },
        { status: 400 },
      );

    const duplicateQuery: Record<string, string>[] = [];
    if (email) duplicateQuery.push({ email });
    if (phone) duplicateQuery.push({ phone });
    if (username) duplicateQuery.push({ username });
    if (await User.exists({ $or: duplicateQuery })) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email, phone, or username is already in use.',
        },
        { status: 409 },
      );
    }

    const dateOfBirth = body.dateOfBirth
      ? new Date(body.dateOfBirth)
      : undefined;
    if (dateOfBirth && Number.isNaN(dateOfBirth.getTime())) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid date of birth.' },
        { status: 400 },
      );
    }

    const user = await User.create({
      name,
      email: email || undefined,
      phone: phone || undefined,
      username: username || undefined,
      password: await hashPassword(password),
      role,
      avatar: typeof body.avatar === 'string' ? body.avatar : '',
      bio: typeof body.bio === 'string' ? body.bio.trim().slice(0, 500) : '',
      dateOfBirth,
      gender: body.gender || undefined,
      address: body.address || undefined,
      socialLinks: body.socialLinks || undefined,
      isActive: body.isActive !== false,
      isVerified: body.isVerified === true,
      isEmployee: body.isEmployee === true,
      isEmployeeApproved:
        body.isEmployee === true && body.isEmployeeApproved === true,
      isEmailVerified: body.isEmailVerified === true,
      isPhoneVerified: body.isPhoneVerified === true,
    });

    const data = user.toObject() as unknown as Record<string, unknown>;
    delete data.password;
    return NextResponse.json(
      { success: true, message: 'User created successfully.', data },
      { status: 201 },
    );
  } catch (error) {
    console.error('ADMIN CREATE USER ERROR:', error);
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email, phone, or username is already in use.',
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { success: false, message: 'Could not create the user.' },
      { status: 500 },
    );
  }
}
