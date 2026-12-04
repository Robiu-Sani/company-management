import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import AuthSession from '@/app/models/AuthSession';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive')
      : null;
    if (!admin?.isActive || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid session ID.' },
        { status: 400 },
      );
    }
    if (auth?.sid === id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Use the sign-out control to end your current session.',
        },
        { status: 400 },
      );
    }

    const result = await AuthSession.updateOne(
      { _id: id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokeReason: 'admin_signed_out' } },
    );
    if (!result.matchedCount) {
      return NextResponse.json(
        {
          success: false,
          message: 'This session is already signed out or no longer exists.',
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, message: 'Session signed out.' });
  } catch (error) {
    console.error('REVOKE AUTH SESSION ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not sign out this session.' },
      { status: 500 },
    );
  }
}
