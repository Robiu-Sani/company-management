/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { hashPassword, authenticate } from '@/app/utils/auth';
import { IUserResponse } from '@/app/interfaces/user.interface';

const sanitizeUser = (user: any): IUserResponse => {
  const data = user.toObject ? user.toObject() : user;

  delete data.password;
  delete data.__v;

  return {
    ...data,
    _id: data._id.toString(),
    isEmployee: data.isEmployee ?? false,
    isEmployeeApproved: data.isEmployeeApproved ?? false,
  };
};

// GET: Admin only - Get all users
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 },
      );
    }

    const admin = await User.findById(auth.sub);

    if (!admin || !admin.isActive || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get('page')) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get('limit')) || 50),
    );

    const search = searchParams.get('search')?.trim();

    const filter: Record<string, any> = {};

    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const employee = searchParams.get('employee');
    const employeeApproved = searchParams.get('employeeApproved');

    if (role && role !== 'all') {
      if (!['user', 'admin'].includes(role)) {
        return NextResponse.json(
          { success: false, message: 'Invalid role filter.' },
          { status: 400 },
        );
      }
      filter.role = role;
    }

    if (status && status !== 'all') {
      if (!['active', 'blocked'].includes(status)) {
        return NextResponse.json(
          { success: false, message: 'Invalid status filter.' },
          { status: 400 },
        );
      }
      filter.isActive = status === 'active';
    }

    if (employee && employee !== 'all') {
      if (!['true', 'false'].includes(employee)) {
        return NextResponse.json(
          { success: false, message: 'Invalid employee filter.' },
          { status: 400 },
        );
      }
      filter.isEmployee = employee === 'true';
    }

    if (employeeApproved && employeeApproved !== 'all') {
      if (!['true', 'false'].includes(employeeApproved)) {
        return NextResponse.json(
          { success: false, message: 'Invalid employee approval filter.' },
          { status: 400 },
        );
      }
      filter.isEmployeeApproved = employeeApproved === 'true';
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
        { phone: { $regex: escaped, $options: 'i' } },
        { username: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [users, total, active, blocked, admins, employees] =
      await Promise.all([
        User.find(filter)
          .select('-password')
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        User.countDocuments(filter),
        User.countDocuments({ ...filter, isActive: true }),
        User.countDocuments({ ...filter, isActive: false }),
        User.countDocuments({ ...filter, role: 'admin' }),
        User.countDocuments({ ...filter, isEmployee: true }),
      ]);

    const usersWithEmployeeStatus = users.map((user) => ({
      ...user,
      isEmployee: user.isEmployee ?? false,
      isEmployeeApproved: user.isEmployeeApproved ?? false,
    }));

    return NextResponse.json({
      success: true,
      message: 'Users retrieved successfully.',
      data: usersWithEmployeeStatus,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      summary: { total, active, blocked, admins, employees },
    });
  } catch (error) {
    console.error('GET USERS ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to retrieve users.' },
      { status: 500 },
    );
  }
}

// POST: Register new user
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const name = typeof body.name === 'string' ? body.name.trim() : '';

    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';

    const password = body.password;

    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { success: false, message: 'Valid name is required.' },
        { status: 400 },
      );
    }

    if (!email && !phone) {
      return NextResponse.json(
        { success: false, message: 'Email or phone is required.' },
        { status: 400 },
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email address.' },
        { status: 400 },
      );
    }

    if (phone && !/^\+?[0-9]{7,15}$/.test(phone.replace(/[\s-]/g, ''))) {
      return NextResponse.json(
        { success: false, message: 'Invalid phone number.' },
        { status: 400 },
      );
    }

    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      return NextResponse.json(
        { success: false, message: 'Password must be 8-128 characters.' },
        { status: 400 },
      );
    }

    const normalizedPhone = phone ? phone.replace(/[\s-]/g, '') : undefined;

    const duplicateConditions = [];

    if (email) duplicateConditions.push({ email });
    if (normalizedPhone) {
      duplicateConditions.push({ phone: normalizedPhone });
    }

    const existingUser = await User.findOne({
      $or: duplicateConditions,
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email or phone number already registered.',
        },
        { status: 409 },
      );
    }

    const hashedPassword = await hashPassword(password);

    // Never accept role or verification status from public input.
    const user = await User.create({
      name,
      email: email || undefined,
      phone: normalizedPhone,
      password: hashedPassword,
      role: 'user',
      isEmployee: false,
      isEmployeeApproved: false,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Registration successful.',
        data: sanitizeUser(user),
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.error('USER REGISTER ERROR:', error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'Email, phone or username already exists.' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: 'Registration failed.' },
      { status: 500 },
    );
  }
}
