import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import { uploadImage, validateImage } from '@/app/utils/uploadImge';

export async function POST(request: NextRequest) {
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

    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'Choose an image to upload.' },
        { status: 400 },
      );
    }

    const validationError = validateImage(file);
    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 },
      );
    }

    const uploadedImage = await uploadImage(file, 'codebiruni/users');
    return NextResponse.json({ success: true, data: uploadedImage });
  } catch (error) {
    console.error('ADMIN AVATAR UPLOAD ERROR:', error);
    return NextResponse.json(
      { success: false, message: 'Could not upload this image.' },
      { status: 500 },
    );
  }
}
