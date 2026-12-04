import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/app/lib/connectDB';
import Blog from '@/app/models/Blog';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

type Context = {
  params: Promise<{ id: string }>;
};

const response = (
  success: boolean,
  message: string,
  data: unknown = null,
  status = 200,
) => {
  return NextResponse.json({ success, message, data }, { status });
};

export async function GET(req: NextRequest, { params }: Context) {
  try {
    await connectDB();
    const auth = await authenticate(req);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response(false, 'Invalid blog ID', null, 400);
    }

    const blog = await Blog.findById(id).lean();

    if (!blog) {
      return response(false, 'Blog not found', null, 404);
    }

    if (blog.status !== 'published' && !isAdmin)
      return response(false, 'Blog not found', null, 404);

    return response(true, 'Blog fetched successfully', blog);
  } catch (error) {
    console.error('GET BLOG ERROR:', error);

    return response(false, 'Failed to fetch blog', null, 500);
  }
}

export async function PATCH(req: NextRequest, { params }: Context) {
  try {
    await connectDB();
    const auth = await authenticate(req);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    if (!admin?.isActive || admin.role !== 'admin')
      return response(false, 'Admin access required', null, auth ? 403 : 401);

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response(false, 'Invalid blog ID', null, 400);
    }

    const body = await req.json();

    const allowedFields = [
      'title',
      'slug',
      'excerpt',
      'content',
      'featuredImage',
      'category',
      'tags',
      'author',
      'authorImage',
      'status',
      'isFeatured',
      'seo',
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return response(false, 'No valid fields provided', null, 400);
    }

    if (
      updateData.status !== undefined &&
      !['draft', 'published', 'archived'].includes(updateData.status as string)
    ) {
      return response(false, 'Invalid blog status', null, 400);
    }

    if (typeof updateData.slug === 'string') {
      updateData.slug = updateData.slug.trim().toLowerCase();

      const existing = await Blog.findOne({
        slug: updateData.slug,
        _id: { $ne: new mongoose.Types.ObjectId(id) },
      } as any);

      if (existing) {
        return response(false, 'Blog slug already exists', null, 409);
      }
    }

    if (typeof updateData.title === 'string') {
      updateData.title = updateData.title.trim();
    }

    if (typeof updateData.excerpt === 'string') {
      updateData.excerpt = updateData.excerpt.trim();
    }

    if (updateData.status === 'published') {
      const current = await Blog.findById(id).select('status publishedAt');

      if (!current) {
        return response(false, 'Blog not found', null, 404);
      }

      if (current.status !== 'published') {
        updateData.publishedAt = new Date();
      }
    } else if (updateData.status === 'draft') {
      updateData.publishedAt = null;
    }

    const blog = await Blog.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!blog) {
      return response(false, 'Blog not found', null, 404);
    }

    return response(true, 'Blog updated successfully', blog);
  } catch (error: unknown) {
    console.error('UPDATE BLOG ERROR:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return response(false, error.message, null, 400);
    }

    return response(false, 'Failed to update blog', null, 500);
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    await connectDB();
    const auth = await authenticate(req);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    if (!admin?.isActive || admin.role !== 'admin')
      return response(false, 'Admin access required', null, auth ? 403 : 401);

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response(false, 'Invalid blog ID', null, 400);
    }

    const blog = await Blog.findByIdAndDelete(id);

    if (!blog) {
      return response(false, 'Blog not found', null, 404);
    }

    return response(true, 'Blog deleted successfully', {
      _id: blog._id,
    });
  } catch (error) {
    console.error('DELETE BLOG ERROR:', error);

    return response(false, 'Failed to delete blog', null, 500);
  }
}
