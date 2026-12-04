import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/app/lib/connectDB';
import Testimonial from '@/app/models/Testimonial';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

type Context = {
  params: Promise<{ id: string }>;
};

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const allowedFields = [
  'name',
  'slug',
  'role',
  'company',
  'avatar',
  'content',
  'rating',
  'project',
  'projectLink',
  'companyWebsite',
  'location',
  'featured',
  'verified',
  'status',
  'order',
];

export async function GET(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();

    const { id } = await params;
    const auth = await authenticate(request);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial ID' },
        { status: 400 },
      );
    }

    const testimonial = await Testimonial.findById(id).lean();

    if (!testimonial) {
      return NextResponse.json(
        { success: false, message: 'Testimonial not found' },
        { status: 404 },
      );
    }

    if (testimonial.status !== 'published' && !isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Testimonial not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Testimonial fetched successfully',
      data: testimonial,
    });
  } catch (error) {
    console.error('GET TESTIMONIAL ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch testimonial' },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();

    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    if (!admin?.isActive || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: auth ? 403 : 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial ID' },
        { status: 400 },
      );
    }

    const body = await request.json();

    const current = await Testimonial.findById(id);

    if (!current) {
      return NextResponse.json(
        { success: false, message: 'Testimonial not found' },
        { status: 404 },
      );
    }

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updateData[field] = body[field];
      }
    }

    const merged = {
      ...current.toObject(),
      ...updateData,
    };

    if (
      typeof merged.name !== 'string' ||
      !merged.name.trim() ||
      typeof merged.content !== 'string' ||
      !merged.content.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Client name and testimonial content are required',
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(Number(merged.rating)) ||
      Number(merged.rating) < 1 ||
      Number(merged.rating) > 5
    ) {
      return NextResponse.json(
        { success: false, message: 'Rating must be between 1 and 5' },
        { status: 400 },
      );
    }

    if (!['draft', 'published'].includes(merged.status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial status' },
        { status: 400 },
      );
    }

    if (updateData.slug !== undefined) {
      if (typeof updateData.slug !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid testimonial slug' },
          { status: 400 },
        );
      }

      updateData.slug = createSlug(updateData.slug);
    }

    if (updateData.name !== undefined) {
      updateData.name = (updateData.name as string).trim();
    }

    if (updateData.content !== undefined) {
      updateData.content = (updateData.content as string).trim();
    }

    const finalSlug = (updateData.slug || current.slug) as string;

    if (!finalSlug) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial slug' },
        { status: 400 },
      );
    }

    const duplicate = await Testimonial.findOne({
      slug: finalSlug,
      _id: { $ne: id },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: 'Testimonial slug already exists' },
        { status: 409 },
      );
    }

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    return NextResponse.json({
      success: true,
      message: 'Testimonial updated successfully',
      data: testimonial,
    });
  } catch (error) {
    console.error('UPDATE TESTIMONIAL ERROR:', error);

    if ((error as { code?: number })?.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'Testimonial slug already exists' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to update testimonial' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();

    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    if (!admin?.isActive || admin.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: auth ? 403 : 401 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial ID' },
        { status: 400 },
      );
    }

    const testimonial = await Testimonial.findByIdAndDelete(id);

    if (!testimonial) {
      return NextResponse.json(
        { success: false, message: 'Testimonial not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Testimonial deleted successfully',
      data: testimonial,
    });
  } catch (error) {
    console.error('DELETE TESTIMONIAL ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to delete testimonial' },
      { status: 500 },
    );
  }
}
