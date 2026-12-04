import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/connectDB';
import Blog from '@/app/models/Blog';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';
import { createDashboardNotification } from '@/app/utils/dashboard-notifications';

const response = (
  success: boolean,
  message: string,
  data: unknown = null,
  status = 200,
) => {
  return NextResponse.json({ success, message, data }, { status });
};

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const auth = await authenticate(req);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');

    const params = req.nextUrl.searchParams;

    const page = Math.max(1, Number(params.get('page')) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 10));

    const search = params.get('search')?.trim() || '';
    const category = params.get('category');
    const status = params.get('status');
    const tag = params.get('tag');
    const featured = params.get('featured');
    const sort = params.get('sort') || 'newest';

    const filter: Record<string, unknown> = {};

    if (!isAdmin) filter.status = 'published';

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { excerpt: { $regex: escaped, $options: 'i' } },
        { tags: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (category) filter.category = category;

    if (tag) filter.tags = tag;

    if (status) {
      if (!['draft', 'published', 'archived'].includes(status)) {
        return response(false, 'Invalid blog status', null, 400);
      }

      if (!isAdmin && status !== 'published')
        return response(false, 'Admin access required', null, 403);

      filter.status = status;
    }

    if (featured !== null) {
      if (!['true', 'false'].includes(featured)) {
        return response(false, 'Invalid featured value', null, 400);
      }

      filter.isFeatured = featured === 'true';
    }

    const sortOptions: Record<string, 1 | -1> =
      sort === 'oldest'
        ? { createdAt: 1 }
        : sort === 'popular'
          ? { views: -1 }
          : sort === 'title'
            ? { title: 1 }
            : { createdAt: -1 };

    const [blogs, total, categories] = await Promise.all([
      Blog.find(filter)
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Blog.countDocuments(filter),
      Blog.distinct('category', isAdmin ? {} : { status: 'published' }),
    ]);

    return response(true, 'Blogs fetched successfully', {
      blogs,
      categories: categories
        .filter(
          (value): value is string =>
            typeof value === 'string' && Boolean(value.trim()),
        )
        .sort((a, b) => a.localeCompare(b)),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    });
  } catch (error: unknown) {
    console.error('GET BLOG ERROR:', error);

    return response(false, 'Failed to fetch blogs', null, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const auth = await authenticate(req);
    const admin = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    if (!auth || !admin?.isActive || admin.role !== 'admin')
      return response(false, 'Admin access required', null, auth ? 403 : 401);

    const body = await req.json();

    const {
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      category,
      tags,
      author,
      authorImage,
      status,
      isFeatured,
      seo,
    } = body;

    if (
      !title?.trim() ||
      !slug?.trim() ||
      !excerpt?.trim() ||
      !content?.trim() ||
      !featuredImage?.trim() ||
      !category?.trim() ||
      !author?.trim()
    ) {
      return response(
        false,
        'Please provide all required blog fields',
        null,
        400,
      );
    }

    if (
      status !== undefined &&
      !['draft', 'published', 'archived'].includes(status)
    ) {
      return response(false, 'Invalid blog status', null, 400);
    }

    if (await Blog.exists({ slug: slug.trim().toLowerCase() })) {
      return response(false, 'Blog slug already exists', null, 409);
    }

    const blog = await Blog.create({
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      featuredImage: featuredImage.trim(),
      category: category.trim(),
      tags: Array.isArray(tags) ? tags : [],
      author: author.trim(),
      authorImage: authorImage || '',
      createdBy: auth.sub,
      status: status || 'draft',
      isFeatured: isFeatured === true,
      seo: {
        metaTitle: seo?.metaTitle || '',
        metaDescription: seo?.metaDescription || '',
        keywords: Array.isArray(seo?.keywords) ? seo.keywords : [],
      },
      publishedAt: status === 'published' ? new Date() : undefined,
    });

    if (blog.status === 'draft') {
      await createDashboardNotification({
        type: 'blog_approval',
        title: 'Blog submitted for approval',
        message: `${blog.title} · by ${blog.author}`,
        href: '/dashboard/blog',
        entityId: blog._id.toString(),
      });
    }

    return response(true, 'Blog created successfully', blog, 201);
  } catch (error: unknown) {
    console.error('CREATE BLOG ERROR:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return response(false, error.message, null, 400);
    }

    return response(false, 'Failed to create blog', null, 500);
  }
}
