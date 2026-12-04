/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import AuthSession from '@/app/models/AuthSession';
import { authenticate, hashPassword } from '@/app/utils/auth';
import { createDashboardNotification } from '@/app/utils/dashboard-notifications';
import { IUpdateUser } from '@/app/interfaces/user.interface';

type Context = {
  params: Promise<{ id: string }>;
};

const sanitizeUser = (user: any) => {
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

// GET: User details
export async function GET(request: NextRequest, { params }: Context) {
  try {
    await connectDB();

    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid user ID.' },
        { status: 400 },
      );
    }

    const currentUser = await User.findById(auth.sub);

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account unavailable.' },
        { status: 401 },
      );
    }

    const isAdmin = currentUser.role === 'admin';
    const isOwner = currentUser._id.toString() === id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { success: false, message: 'Access denied.' },
        { status: 403 },
      );
    }

    const user = await User.findById(id).select('-password');

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error('GET USER ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to retrieve user.' },
      { status: 500 },
    );
  }
}

// PATCH: Update user
export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    await connectDB();

    const auth = await authenticate(request);

    if (!auth) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid user ID.' },
        { status: 400 },
      );
    }

    const currentUser = await User.findById(auth.sub);

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account unavailable.' },
        { status: 401 },
      );
    }

    const isAdmin = currentUser.role === 'admin';
    const isOwner = currentUser._id.toString() === id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { success: false, message: 'Access denied.' },
        { status: 403 },
      );
    }

    const body = await request.json();

    const allowedFields: (keyof IUpdateUser)[] = [
      'name',
      'username',
      'email',
      'phone',
      'avatar',
      'coverImage',
      'bio',
      'dateOfBirth',
      'gender',
      'address',
      'socialLinks',
      'isEmployee',
    ];

    const updateData: Record<string, any> = {};

    if (!isAdmin && body.isEmployeeApproved !== undefined) {
      return NextResponse.json(
        { success: false, message: 'Only admins can approve employee status.' },
        { status: 403 },
      );
    }

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Only admins can update roles, account status and verification fields.
    if (isAdmin) {
      const adminFields = [
        'role',
        'isActive',
        'isVerified',
        'isEmployeeApproved',
        'isEmailVerified',
        'isPhoneVerified',
      ];

      for (const field of adminFields) {
        if (body[field] !== undefined) {
          updateData[field] = body[field];
        }
      }

      if (body.password !== undefined) {
        if (
          typeof body.password !== 'string' ||
          body.password.length < 8 ||
          body.password.length > 128
        ) {
          return NextResponse.json(
            { success: false, message: 'Password must be 8-128 characters.' },
            { status: 400 },
          );
        }
        updateData.password = await hashPassword(body.password);
      }

      if (
        updateData.role !== undefined &&
        !['user', 'admin'].includes(updateData.role)
      ) {
        return NextResponse.json(
          { success: false, message: 'Invalid role.' },
          { status: 400 },
        );
      }

      if (
        updateData.isActive !== undefined &&
        typeof updateData.isActive !== 'boolean'
      ) {
        return NextResponse.json(
          { success: false, message: 'isActive must be a boolean.' },
          { status: 400 },
        );
      }

      if (
        currentUser._id.toString() === id &&
        (updateData.isActive === false || updateData.role === 'user')
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'You cannot block or remove administrator access from your own account.',
          },
          { status: 400 },
        );
      }
    }

    for (const field of ['isEmployee', 'isEmployeeApproved'] as const) {
      if (
        updateData[field] !== undefined &&
        typeof updateData[field] !== 'boolean'
      ) {
        return NextResponse.json(
          { success: false, message: `${field} must be a boolean.` },
          { status: 400 },
        );
      }
    }

    for (const field of [
      'isVerified',
      'isEmailVerified',
      'isPhoneVerified',
    ] as const) {
      if (
        updateData[field] !== undefined &&
        typeof updateData[field] !== 'boolean'
      ) {
        return NextResponse.json(
          { success: false, message: `${field} must be a boolean.` },
          { status: 400 },
        );
      }
    }

    if (updateData.isEmployee === false) {
      if (updateData.isEmployeeApproved === true) {
        return NextResponse.json(
          {
            success: false,
            message:
              'An account must be marked as an employee before approval.',
          },
          { status: 400 },
        );
      }
      updateData.isEmployeeApproved = false;
    }

    if (
      updateData.isEmployeeApproved === true &&
      updateData.isEmployee === undefined
    ) {
      const targetUser = await User.findById(id).select('isEmployee');
      if (!targetUser?.isEmployee) {
        return NextResponse.json(
          {
            success: false,
            message: 'Mark this account as an employee before approving it.',
          },
          { status: 400 },
        );
      }
    }

    if (updateData.email !== undefined) {
      if (typeof updateData.email !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid email.' },
          { status: 400 },
        );
      }

      updateData.email = updateData.email.trim().toLowerCase() || undefined;

      if (
        updateData.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)
      ) {
        return NextResponse.json(
          { success: false, message: 'Invalid email address.' },
          { status: 400 },
        );
      }
    }

    if (updateData.phone !== undefined) {
      if (typeof updateData.phone !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid phone number.' },
          { status: 400 },
        );
      }

      updateData.phone = updateData.phone.replace(/[\s-]/g, '') || undefined;

      if (updateData.phone && !/^\+?[0-9]{7,15}$/.test(updateData.phone)) {
        return NextResponse.json(
          { success: false, message: 'Invalid phone number.' },
          { status: 400 },
        );
      }
    }

    if (updateData.name !== undefined) {
      if (
        typeof updateData.name !== 'string' ||
        updateData.name.trim().length < 2 ||
        updateData.name.trim().length > 100
      ) {
        return NextResponse.json(
          { success: false, message: 'Invalid name.' },
          { status: 400 },
        );
      }

      updateData.name = updateData.name.trim();
    }

    if (updateData.username !== undefined) {
      if (typeof updateData.username !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid username.' },
          { status: 400 },
        );
      }

      updateData.username =
        updateData.username.trim().toLowerCase() || undefined;
      if (
        updateData.username &&
        !/^[a-z0-9_]{3,30}$/.test(updateData.username)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: 'Username must be 3-30 letters, numbers, or underscores.',
          },
          { status: 400 },
        );
      }
    }

    const employeeApplication =
      !isAdmin && updateData.isEmployee === true
        ? await User.findById(id).select('isEmployee')
        : null;

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    ).select('-password');

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 },
      );
    }

    if (
      employeeApplication &&
      !employeeApplication.isEmployee &&
      user.isEmployee
    ) {
      await createDashboardNotification({
        type: 'employee_application',
        title: 'Employee access requested',
        message: `${user.name}${user.email ? ` · ${user.email}` : ''} requested employee access.`,
        href: '/dashboard/employee',
        entityId: user._id.toString(),
      });
    }

    await AuthSession.updateMany(
      { userId: id },
      {
        $set: {
          'userSnapshot.name': user.name,
          'userSnapshot.email': user.email || '',
          'userSnapshot.phone': user.phone || '',
          'userSnapshot.role': user.role,
          'userSnapshot.avatar': user.avatar || '',
        },
      },
    );

    if (updateData.isActive === false) {
      await AuthSession.updateMany(
        { userId: id, revokedAt: null },
        { $set: { revokedAt: new Date(), revokeReason: 'account_blocked' } },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User updated successfully.',
      data: sanitizeUser(user),
    });
  } catch (error: any) {
    console.error('UPDATE USER ERROR:', error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'Email, phone or username already exists.' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to update user.' },
      { status: 500 },
    );
  }
}

// DELETE: Admin only
export async function DELETE(request: NextRequest, { params }: Context) {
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

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid user ID.' },
        { status: 400 },
      );
    }

    if (admin._id.toString() === id) {
      return NextResponse.json(
        {
          success: false,
          message: 'You cannot delete your own admin account.',
        },
        { status: 400 },
      );
    }

    await AuthSession.updateMany(
      { userId: id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokeReason: 'user_deleted' } },
    );
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    console.error('DELETE USER ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to delete user.' },
      { status: 500 },
    );
  }
}
