import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

import connectDB from '@/app/lib/connectDB';
import Template from '@/app/models/Template';
import User from '@/app/models/user';

import { authenticate } from '@/app/utils/auth';
import { uploadImage, validateImage } from '@/app/utils/uploadImge';

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAdmin = async (request: NextRequest) => {
  const auth = await authenticate(request);

  if (!auth) {
    return {
      error: NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 },
      ),
    };
  }

  const admin = await User.findById(auth.sub).select('role isActive').lean();

  if (!admin || admin.role !== 'admin' || !admin.isActive) {
    return {
      error: NextResponse.json(
        { success: false, message: 'Admin access required.' },
        { status: 403 },
      ),
    };
  }

  return { auth };
};

// ============================================
// GET: GET TEMPLATES
// ============================================

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const auth = await authenticate(request);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(admin?.isActive && admin.role === 'admin');

    const { searchParams } = request.nextUrl;

    const search = searchParams.get('search')?.trim() || '';
    const category = searchParams.get('category')?.trim() || '';

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get('page') || '1', 10) || 1,
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(searchParams.get('limit') || '12', 10) || 12),
    );

    const sort = searchParams.get('sort') || 'random';

    if (!['random', 'newest', 'oldest'].includes(sort)) {
      return NextResponse.json(
        { success: false, message: 'Invalid sort option.' },
        { status: 400 },
      );
    }

    const activeFilter = searchParams.get('active');
    const filter: Record<string, unknown> = { isActive: true };

    if (
      isAdmin &&
      activeFilter &&
      ['all', 'true', 'false'].includes(activeFilter)
    ) {
      if (activeFilter === 'all') delete filter.isActive;
      else filter.isActive = activeFilter === 'true';
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');

      filter.$or = [
        { projectName: regex },
        { description: regex },
        { tags: regex },
      ];
    }

    const skip = (page - 1) * limit;

    const [total, categories, activeCount, inactiveCount] = await Promise.all([
      Template.countDocuments(filter),
      Template.distinct('category', isAdmin ? {} : { isActive: true }),
      Template.countDocuments({ isActive: true }),
      Template.countDocuments({ isActive: false }),
    ]);

    let templates;

    if (sort === 'random') {
      templates = await Template.aggregate([
        { $match: filter },
        {
          $set: {
            randomValue: { $rand: {} },
          },
        },
        { $sort: { randomValue: 1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $project: {
            randomValue: 0,
            __v: 0,
          },
        },
      ]);
    } else {
      const sortOrder = sort === 'newest' ? -1 : 1;

      templates = await Template.find(filter)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean();
    }

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      message: 'Templates fetched successfully.',
      data: templates,
      filters: {
        categories: categories
          .filter(
            (value): value is string =>
              typeof value === 'string' && Boolean(value.trim()),
          )
          .sort((a, b) => a.localeCompare(b)),
      },
      stats: {
        total: isAdmin ? activeCount + inactiveCount : activeCount,
        active: activeCount,
        inactive: isAdmin ? inactiveCount : 0,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error('GET TEMPLATES ERROR:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch templates.',
      },
      { status: 500 },
    );
  }
}

// ============================================
// POST: CREATE TEMPLATE
// ============================================

export async function POST(request: NextRequest) {
  let uploadedPublicId: string | null = null;

  try {
    await connectDB();

    const { auth, error } = await getAdmin(request);

    if (error) return error;

    const formData = await request.formData();

    const projectName = String(formData.get('projectName') || '').trim();

    const description = String(formData.get('description') || '').trim();

    const category = String(formData.get('category') || 'General').trim();

    const image = formData.get('image');

    const isActiveValue = formData.get('isActive');

    const isActive =
      isActiveValue === null ? true : String(isActiveValue) === 'true';

    const tagsValue = formData.get('tags');

    let tags: string[] = [];

    if (typeof tagsValue === 'string' && tagsValue.trim()) {
      try {
        const parsed = JSON.parse(tagsValue);

        if (Array.isArray(parsed)) {
          tags = parsed
            .filter((tag): tag is string => typeof tag === 'string')
            .map((tag) => tag.trim())
            .filter(Boolean);
        }
      } catch {
        tags = tagsValue
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean);
      }
    }

    if (projectName.length < 2 || projectName.length > 150) {
      return NextResponse.json(
        {
          success: false,
          message: 'Project name must be between 2 and 150 characters.',
        },
        { status: 400 },
      );
    }

    if (!description) {
      return NextResponse.json(
        {
          success: false,
          message: 'Description is required.',
        },
        { status: 400 },
      );
    }

    if (!category || category.length > 100) {
      return NextResponse.json(
        { success: false, message: 'Invalid category.' },
        { status: 400 },
      );
    }

    if (!(image instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'Template image is required.' },
        { status: 400 },
      );
    }

    const imageError = validateImage(image);

    if (imageError) {
      return NextResponse.json(
        { success: false, message: imageError },
        { status: 400 },
      );
    }

    const uploadedImage = await uploadImage(image);

    uploadedPublicId = uploadedImage.publicId;

    const template = await Template.create({
      projectName,
      description,
      category,
      tags,
      isActive,
      image: {
        url: uploadedImage.url,
        publicId: uploadedImage.publicId,
      },
      createdBy: new mongoose.Types.ObjectId(auth.sub),
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Template created successfully.',
        data: template,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('CREATE TEMPLATE ERROR:', error);

    // Remove uploaded image if database creation fails.
    if (uploadedPublicId) {
      try {
        const { deleteImage } = await import('@/app/utils/uploadImge');
        await deleteImage(uploadedPublicId);
      } catch (cleanupError) {
        console.error('CLOUDINARY CLEANUP ERROR:', cleanupError);
      }
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : 'Failed to create template.',
      },
      { status: 500 },
    );
  }
}
