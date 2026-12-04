import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import DashboardNotification from '@/app/models/DashboardNotification';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import mongoose from 'mongoose';

async function requireAdmin(request: NextRequest) {
  const auth = await authenticate(request);
  const admin = auth
    ? await User.findById(auth.sub).select('role isActive')
    : null;
  return Boolean(admin?.isActive && admin.role === 'admin');
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      );
    }

    const limit = Math.min(
      50,
      Math.max(1, Number(request.nextUrl.searchParams.get('limit')) || 20),
    );
    const now = new Date();
    const [notifications, unread, total] = await Promise.all([
      DashboardNotification.find({ expiresAt: { $gt: now } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      DashboardNotification.countDocuments({
        readAt: null,
        expiresAt: { $gt: now },
      }),
      DashboardNotification.countDocuments({ expiresAt: { $gt: now } }),
    ]);

    return NextResponse.json({
      success: true,
      data: notifications,
      unread,
      total,
      retentionDays: 30,
    });
  } catch (error) {
    console.error('GET DASHBOARD NOTIFICATIONS ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not load dashboard notifications.' },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectDB();
    if (!(await requireAdmin(request))) {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      );
    }

    const body = await request.json();
    const filter: Record<string, unknown> = {
      readAt: null,
      expiresAt: { $gt: new Date() },
    };
    if (body.markAll === true) {
      // Keep the filter scoped to all unread, unexpired notifications.
    } else if (
      Array.isArray(body.ids) &&
      body.ids.length > 0 &&
      body.ids.length <= 50 &&
      body.ids.every(
        (id: unknown) =>
          typeof id === 'string' && mongoose.Types.ObjectId.isValid(id),
      )
    ) {
      filter._id = { $in: body.ids };
    } else {
      return NextResponse.json(
        {
          success: false,
          message: 'Provide notification IDs or markAll: true.',
        },
        { status: 400 },
      );
    }

    const result = await DashboardNotification.updateMany(filter, {
      $set: { readAt: new Date() },
    });
    return NextResponse.json({ success: true, updated: result.modifiedCount });
  } catch (error) {
    console.error('UPDATE DASHBOARD NOTIFICATIONS ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not update notifications.' },
      { status: 500 },
    );
  }
}
