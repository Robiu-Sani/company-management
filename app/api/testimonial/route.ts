import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/app/lib/connectDB';
import Testimonial from '@/app/models/Testimonial';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);

    const auth = await authenticate(request);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');

    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const rating = searchParams.get('rating');
    const featured = searchParams.get('featured');

    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get('limit')) || 12),
    );

    const filter: Record<string, unknown> = {};
    if (!isAdmin) filter.status = 'published';

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { project: { $regex: search, $options: 'i' } },
      ];
    }

    if (isAdmin && ['draft', 'published'].includes(status)) {
      filter.status = status;
    }

    if (rating && Number.isInteger(Number(rating))) {
      const ratingValue = Number(rating);
      if (ratingValue >= 1 && ratingValue <= 5) {
        filter.rating = ratingValue;
      }
    }

    if (featured === 'true' || featured === 'false') {
      filter.featured = featured === 'true';
    }

    const skip = (page - 1) * limit;

    const [data, total, published, drafts, featuredCount] = await Promise.all([
      Testimonial.find(filter)
        .sort({ order: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Testimonial.countDocuments(filter),
      Testimonial.countDocuments({ status: 'published' }),
      Testimonial.countDocuments({ status: 'draft' }),
      Testimonial.countDocuments({ featured: true }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Testimonials fetched successfully',
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        total: await Testimonial.countDocuments(),
        published,
        drafts,
        featured: featuredCount,
      },
    });
  } catch (error) {
    console.error('GET TESTIMONIAL ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch testimonials' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const {
      name,
      slug,
      role,
      company,
      avatar,
      content,
      rating,
      project,
      projectLink,
      companyWebsite,
      location,
      featured,
      verified,
      status,
      order,
    } = body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof content !== 'string' ||
      !content.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Client name and testimonial content are required',
        },
        { status: 400 },
      );
    }

    const ratingValue = rating === undefined ? 5 : Number(rating);

    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      return NextResponse.json(
        { success: false, message: 'Rating must be between 1 and 5' },
        { status: 400 },
      );
    }

    if (status !== undefined && !['draft', 'published'].includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial status' },
        { status: 400 },
      );
    }

    const finalSlug = createSlug(
      typeof slug === 'string' && slug.trim() ? slug : name,
    );

    if (!finalSlug) {
      return NextResponse.json(
        { success: false, message: 'Invalid testimonial slug' },
        { status: 400 },
      );
    }

    const existing = await Testimonial.findOne({ slug: finalSlug });

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Testimonial slug already exists' },
        { status: 409 },
      );
    }

    const testimonial = await Testimonial.create({
      name: name.trim(),
      slug: finalSlug,
      role: role || '',
      company: company || '',
      avatar: avatar || '',
      content: content.trim(),
      rating: ratingValue,
      project: project || '',
      projectLink: projectLink || '',
      companyWebsite: companyWebsite || '',
      location: location || '',
      featured: Boolean(featured),
      verified: Boolean(verified),
      status: status || 'draft',
      order: Number(order) || 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Testimonial created successfully',
        data: testimonial,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('CREATE TESTIMONIAL ERROR:', error);

    if ((error as { code?: number })?.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'Testimonial slug already exists' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to create testimonial' },
      { status: 500 },
    );
  }
}
