import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/app/lib/connectDB';
import Project from '@/app/models/Project';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid project ID' },
        { status: 400 },
      );
    }

    const auth = await authenticate(request);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive')
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');
    const project = await Project.findOne({
      _id: id,
      ...(isAdmin ? {} : { status: 'published' }),
    }).lean();

    if (!project) {
      return NextResponse.json(
        { success: false, message: 'Project not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Project fetched successfully',
      data: project,
    });
  } catch (error) {
    console.error('GET PROJECT ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch project' },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();
    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive')
      : null;
    if (!admin?.isActive || admin.role !== 'admin')
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: auth ? 403 : 401 },
      );

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid project ID' },
        { status: 400 },
      );
    }

    const body = await request.json();

    const allowedFields = [
      'name',
      'slug',
      'images',
      'shortTitle',
      'title',
      'description',
      'techs',
      'link',
      'githubLink',
      'category',
      'client',
      'featured',
      'status',
      'order',
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updateData[field] = body[field];
      }
    }

    if (typeof updateData.slug === 'string') {
      updateData.slug = updateData.slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    if (updateData.status !== undefined) {
      if (!['draft', 'published'].includes(updateData.status as string)) {
        return NextResponse.json(
          { success: false, message: 'Invalid project status' },
          { status: 400 },
        );
      }
    }

    if (updateData.images !== undefined && !Array.isArray(updateData.images)) {
      return NextResponse.json(
        { success: false, message: 'Images must be an array' },
        { status: 400 },
      );
    }

    if (updateData.techs !== undefined && !Array.isArray(updateData.techs)) {
      return NextResponse.json(
        { success: false, message: 'Techs must be an array' },
        { status: 400 },
      );
    }

    const project = await Project.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!project) {
      return NextResponse.json(
        { success: false, message: 'Project not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    console.error('UPDATE PROJECT ERROR:', error);

    if (
      error instanceof mongoose.Error.ValidationError ||
      (error as { code?: number })?.code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Validation failed or project slug already exists',
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to update project' },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();
    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive')
      : null;
    if (!admin?.isActive || admin.role !== 'admin')
      return NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: auth ? 403 : 401 },
      );

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid project ID' },
        { status: 400 },
      );
    }

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: 'Project not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Project deleted successfully',
      data: project,
    });
  } catch (error) {
    console.error('DELETE PROJECT ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to delete project' },
      { status: 500 },
    );
  }
}
