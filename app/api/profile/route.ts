import { NextRequest, NextResponse } from 'next/server';
import { unstable_rethrow } from 'next/navigation';
import connectDB from '@/app/lib/connectDB';
import Blog from '@/app/models/Blog';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth)
      return NextResponse.json(
        { success: false, message: 'Please sign in again.' },
        { status: 401 },
      );
    const user = await User.findById(auth.sub).select('-password -__v').lean();
    if (!user || !user.isActive)
      return NextResponse.json(
        { success: false, message: 'Account unavailable.' },
        { status: 401 },
      );
    const ownership = {
      $or: [
        { createdBy: user._id },
        { createdBy: { $exists: false }, author: user.name },
      ],
    };
    const [blogs, blogCount, publishedCount, draftCount] = await Promise.all([
      Blog.find(ownership).sort({ createdAt: -1 }).limit(100).lean(),
      Blog.countDocuments(ownership),
      Blog.countDocuments({ ...ownership, status: 'published' }),
      Blog.countDocuments({ ...ownership, status: 'draft' }),
    ]);
    return NextResponse.json({
      success: true,
      data: { user, blogs, blogCount, publishedCount, draftCount },
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error('GET PROFILE ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not load your profile.' },
      { status: 500 },
    );
  }
}
