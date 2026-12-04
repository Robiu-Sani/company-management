import { NextRequest, NextResponse } from 'next/server';
import { unstable_rethrow } from 'next/navigation';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth)
      return NextResponse.json(
        { success: false, message: 'Sign in to use messages.' },
        { status: 401 },
      );
    const currentUser = await User.findById(auth.sub)
      .select('name email phone avatar isActive')
      .lean();
    if (!currentUser?.isActive)
      return NextResponse.json(
        { success: false, message: 'Your account is not available.' },
        { status: 403 },
      );
    const search = request.nextUrl.searchParams
      .get('search')
      ?.trim()
      .slice(0, 100);
    const filter: Record<string, unknown> = {
      isActive: true,
      _id: { $ne: currentUser._id },
    };
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
        { phone: { $regex: escaped, $options: 'i' } },
        { username: { $regex: escaped, $options: 'i' } },
      ];
    }
    const contacts = await User.find(filter)
      .select('name email phone avatar')
      .sort({ name: 1 })
      .limit(100)
      .lean();
    return NextResponse.json({
      success: true,
      data: {
        currentUser: {
          id: String(currentUser._id),
          name: currentUser.name,
          email: currentUser.email || '',
          phone: currentUser.phone || '',
          avatar: currentUser.avatar || '',
        },
        contacts: contacts.map((user) => ({
          id: String(user._id),
          name: user.name,
          email: user.email || '',
          phone: user.phone || '',
          avatar: user.avatar || '',
        })),
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error('GET MESSAGE CONTACTS ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not load contacts.' },
      { status: 500 },
    );
  }
}
