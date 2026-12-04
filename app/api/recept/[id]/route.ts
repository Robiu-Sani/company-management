import connectDB from '@/app/lib/connectDB';
import Receipt from '@/app/models/Receipt';
import { NextResponse } from 'next/server';
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id))
      return NextResponse.json({ success: false }, { status: 404 });
    await connectDB();
    const receipt = await Receipt.findById(id).select('-clientEmail').lean();
    if (!receipt) return NextResponse.json({ success: false }, { status: 404 });
    return NextResponse.json({ success: true, receipt });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
