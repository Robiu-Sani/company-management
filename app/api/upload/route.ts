import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import { uploadImage, validateImage } from '@/app/utils/uploadImge';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth)
      return NextResponse.json({ success: false, message: 'Sign in to upload images.' }, { status: 401 });
    const user = await User.findById(auth.sub).select('isActive').lean();
    if (!user?.isActive)
      return NextResponse.json({ success: false, message: 'Account unavailable.' }, { status: 403 });

    const data = await request.formData();
    const file = data.get('file');
    if (!(file instanceof File))
      return NextResponse.json({ success: false, message: 'Choose an image file.' }, { status: 400 });

    const validationError = validateImage(file);
    if (validationError)
      return NextResponse.json({ success: false, message: validationError }, { status: 400 });

    const uploaded = await uploadImage(file, `codebiruni/${auth.sub}`);
    return NextResponse.json({ success: true, data: uploaded }, { status: 201 });
  } catch (error) {
    console.error('IMAGE UPLOAD ERROR:', error);
    return NextResponse.json({ success: false, message: 'Could not upload this image.' }, { status: 500 });
  }
}
