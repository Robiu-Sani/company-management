import { NextRequest, NextResponse } from 'next/server';
import { unstable_rethrow } from 'next/navigation';
import connectDB from '@/app/lib/connectDB';
import AuthSession from '@/app/models/AuthSession';
import User from '@/app/models/user';
import { ACCESS_TOKEN_SECONDS, authenticate } from '@/app/utils/auth';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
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

    const params = request.nextUrl.searchParams;
    const page = Math.max(1, Number(params.get('page')) || 1);
    const limit = Math.min(50, Math.max(1, Number(params.get('limit')) || 50));
    const status = params.get('status') || 'all';
    const search = params.get('search')?.trim() || '';
    const userId = params.get('userId');
    if (userId && !mongoose.Types.ObjectId.isValid(userId))
      return NextResponse.json(
        { success: false, message: 'Invalid user ID.' },
        { status: 400 },
      );
    if (!['all', 'active', 'signed-out', 'expired'].includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid session status.' },
        { status: 400 },
      );
    }

    const baseFilter: Record<string, unknown> = {};
    if (userId) baseFilter.userId = new mongoose.Types.ObjectId(userId);
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      baseFilter.$or = [
        { 'userSnapshot.name': { $regex: escaped, $options: 'i' } },
        { 'userSnapshot.email': { $regex: escaped, $options: 'i' } },
        { 'userSnapshot.phone': { $regex: escaped, $options: 'i' } },
        { ipAddress: { $regex: escaped, $options: 'i' } },
        { userAgent: { $regex: escaped, $options: 'i' } },
      ];
    }

    const now = new Date();
    const statusFilter: Record<string, unknown> =
      status === 'active'
        ? { revokedAt: null, expiresAt: { $gt: now } }
        : status === 'signed-out'
          ? { revokedAt: { $ne: null } }
          : status === 'expired'
            ? { revokedAt: null, expiresAt: { $lte: now } }
            : {};
    const filter = { ...baseFilter, ...statusFilter };
    const [sessions, total, active, signedOut, expired, today] =
      await Promise.all([
        AuthSession.find(filter)
          .select('-refreshTokenHash')
          .populate({
            path: 'userId',
            select: 'name email phone avatar role isActive',
          })
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        AuthSession.countDocuments(filter),
        AuthSession.countDocuments({
          ...baseFilter,
          revokedAt: null,
          expiresAt: { $gt: now },
        }),
        AuthSession.countDocuments({ ...baseFilter, revokedAt: { $ne: null } }),
        AuthSession.countDocuments({
          ...baseFilter,
          revokedAt: null,
          expiresAt: { $lte: now },
        }),
        AuthSession.countDocuments({
          ...baseFilter,
          createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        }),
      ]);

    const data = sessions.map((session) => {
      const liveUser =
        session.userId &&
        typeof session.userId === 'object' &&
        'name' in session.userId
          ? (session.userId as unknown as {
              _id: string;
              name: string;
              email?: string;
              phone?: string;
              avatar?: string;
              role: 'user' | 'admin';
              isActive: boolean;
            })
          : null;
      const state = session.revokedAt
        ? 'signed-out'
        : session.expiresAt <= now
          ? 'expired'
          : 'active';
      return {
        id: String(session._id),
        userId: liveUser ? String(liveUser._id) : String(session.userId),
        user: liveUser || session.userSnapshot,
        ipAddress: session.ipAddress || '',
        userAgent: session.userAgent || '',
        createdAt: session.createdAt,
        lastSeenAt: session.lastSeenAt,
        accessExpiresAt:
          session.accessExpiresAt ||
          new Date(session.createdAt.getTime() + ACCESS_TOKEN_SECONDS * 1000),
        expiresAt: session.expiresAt,
        deleteAt: session.deleteAt,
        revokedAt: session.revokedAt || null,
        revokeReason: session.revokeReason || '',
        legacyMigrated: session.legacyMigrated === true,
        status: state,
      };
    });

    return NextResponse.json({
      success: true,
      data,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
      summary: { active, signedOut, expired, today },
      retentionDays: 90,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error('GET AUTH SESSIONS ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not load sign-in activity.' },
      { status: 500 },
    );
  }
}
