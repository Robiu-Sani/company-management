import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/app/lib/connectDB';
import Project from '@/app/models/Project';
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

    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const featured = searchParams.get('featured');
    const auth = await authenticate(request);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive')
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get('limit')) || 12),
    );

    const filter: Record<string, unknown> = isAdmin
      ? {}
      : { status: 'published' };

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { title: { $regex: escaped, $options: 'i' } },
        { shortTitle: { $regex: escaped, $options: 'i' } },
        { techs: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (category) filter.category = category;
    if (isAdmin && status && ['draft', 'published'].includes(status)) {
      filter.status = status;
    }
    if (featured === 'true' || featured === 'false') {
      filter.featured = featured === 'true';
    }

    const skip = (page - 1) * limit;

    const [projects, total, categories] = await Promise.all([
      Project.find(filter)
        .sort({ order: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(filter),
      Project.distinct('category', isAdmin ? {} : { status: 'published' }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: 'Projects fetched successfully',
        data: projects,
        filters: {
          categories: categories
            .filter(
              (value): value is string =>
                typeof value === 'string' && Boolean(value.trim()),
            )
            .sort((a, b) => a.localeCompare(b)),
        },
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('GET PROJECT ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch projects' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const {
      name,
      slug,
      images,
      shortTitle,
      title,
      description,
      techs,
      link,
      githubLink,
      category,
      client,
      featured,
      status,
      order,
    } = body;

    if (
      !name?.trim() ||
      !shortTitle?.trim() ||
      !title?.trim() ||
      !description?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Name, short title, title and description are required',
        },
        { status: 400 },
      );
    }

    const finalSlug = createSlug(slug || name);

    if (!finalSlug) {
      return NextResponse.json(
        { success: false, message: 'Invalid project slug' },
        { status: 400 },
      );
    }

    const existingProject = await Project.findOne({ slug: finalSlug });

    if (existingProject) {
      return NextResponse.json(
        { success: false, message: 'A project with this slug already exists' },
        { status: 409 },
      );
    }

    const project = await Project.create({
      name: name.trim(),
      slug: finalSlug,
      images: Array.isArray(images) ? images : [],
      shortTitle: shortTitle.trim(),
      title: title.trim(),
      description: description.trim(),
      techs: Array.isArray(techs) ? techs : [],
      link: link || '',
      githubLink: githubLink || '',
      category: category || 'Web Development',
      client: client || '',
      featured: Boolean(featured),
      status: status === 'published' ? 'published' : 'draft',
      order: Number(order) || 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Project created successfully',
        data: project,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('CREATE PROJECT ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to create project' },
      { status: 500 },
    );
  }
}
