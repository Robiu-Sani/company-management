import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

import connectDB from '@/app/lib/connectDB';
import WebsiteRequest from '@/app/models/Request';
import User from '@/app/models/user';

import { authenticate } from '@/app/utils/auth';

type RouteContext = {
  params: Promise<{ id: string }>;
};

const requireAdmin = async (
  request: NextRequest,
): Promise<NextResponse | null> => {
  const auth = await authenticate(request);

  if (!auth?.sub) {
    return NextResponse.json(
      { success: false, message: 'Unauthorized.' },
      { status: 401 },
    );
  }

  const admin = await User.findById(auth.sub).select('role isActive').lean();

  if (!admin || admin.role !== 'admin' || !admin.isActive) {
    return NextResponse.json(
      { success: false, message: 'Admin access required.' },
      { status: 403 },
    );
  }

  return null;
};

const validId = (id: string) => mongoose.isValidObjectId(id);

const allowedStatuses = [
  'pending',
  'contacted',
  'in_progress',
  'completed',
  'cancelled',
];

// ============================================
// GET: SINGLE REQUEST
// ============================================

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();

    const authError = await requireAdmin(request);

    if (authError) return authError;

    const { id } = await params;

    if (!validId(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid request ID.' },
        { status: 400 },
      );
    }

    const websiteRequest = await WebsiteRequest.findById(id).lean();

    if (!websiteRequest) {
      return NextResponse.json(
        { success: false, message: 'Website request not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Website request fetched successfully.',
      data: websiteRequest,
    });
  } catch (error) {
    console.error('GET SINGLE REQUEST ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch website request.' },
      { status: 500 },
    );
  }
}

// ============================================
// PATCH: UPDATE REQUEST
// ============================================

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();

    const authError = await requireAdmin(request);

    if (authError) return authError;

    const { id } = await params;

    if (!validId(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid request ID.' },
        { status: 400 },
      );
    }

    const body = await request.json();

    const allowedFields = ['status', 'adminNote'];

    const unknownFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field),
    );

    if (unknownFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Unsupported fields: ${unknownFields.join(', ')}`,
        },
        { status: 400 },
      );
    }

    if (Object.keys(body).length === 0) {
      return NextResponse.json(
        { success: false, message: 'No update data provided.' },
        { status: 400 },
      );
    }

    const updateData: {
      status?: string;
      adminNote?: string;
    } = {};

    if (body.status !== undefined) {
      if (!allowedStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, message: 'Invalid request status.' },
          { status: 400 },
        );
      }

      updateData.status = body.status;
    }

    if (body.adminNote !== undefined) {
      if (typeof body.adminNote !== 'string' || body.adminNote.length > 3000) {
        return NextResponse.json(
          { success: false, message: 'Invalid admin note.' },
          { status: 400 },
        );
      }

      updateData.adminNote = body.adminNote.trim();
    }

    const websiteRequest = await WebsiteRequest.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!websiteRequest) {
      return NextResponse.json(
        { success: false, message: 'Website request not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Website request updated successfully.',
      data: websiteRequest,
    });
  } catch (error) {
    console.error('UPDATE REQUEST ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to update website request.' },
      { status: 500 },
    );
  }
}

// ============================================
// DELETE: DELETE REQUEST
// ============================================

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();

    const authError = await requireAdmin(request);

    if (authError) return authError;

    const { id } = await params;

    if (!validId(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid request ID.' },
        { status: 400 },
      );
    }

    const websiteRequest = await WebsiteRequest.findByIdAndDelete(id);

    if (!websiteRequest) {
      return NextResponse.json(
        { success: false, message: 'Website request not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Website request deleted successfully.',
    });
  } catch (error) {
    console.error('DELETE REQUEST ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to delete website request.' },
      { status: 500 },
    );
  }
}
