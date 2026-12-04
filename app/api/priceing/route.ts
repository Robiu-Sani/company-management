import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/app/lib/connectDB';
import Pricing from '@/app/models/Pricing';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const pricingTypes = [
  'monthly',
  'yearly',
  'perperson',
  'userbase',
  'custom',
  'builded',
];

function validatePricing(body: Record<string, unknown>) {
  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    return 'Pricing name is required';
  }

  if (!pricingTypes.includes(body.pricingType as string)) {
    return 'Invalid pricing type';
  }

  if (
    body.price !== undefined &&
    (!Number.isFinite(Number(body.price)) || Number(body.price) < 0)
  ) {
    return 'Price must be a valid non-negative number';
  }

  if (
    body.yearlyDiscount !== undefined &&
    (!Number.isFinite(Number(body.yearlyDiscount)) ||
      Number(body.yearlyDiscount) < 0 ||
      Number(body.yearlyDiscount) > 100)
  ) {
    return 'Yearly discount must be between 0 and 100';
  }

  if (body.features !== undefined && !Array.isArray(body.features)) {
    return 'Features must be an array';
  }

  if (body.tiers !== undefined && !Array.isArray(body.tiers)) {
    return 'Pricing tiers must be an array';
  }

  if (
    body.status !== undefined &&
    !['draft', 'published'].includes(body.status as string)
  ) {
    return 'Invalid pricing status';
  }

  if (body.tiers && Array.isArray(body.tiers)) {
    for (const tier of body.tiers) {
      if (
        !Number.isFinite(Number(tier.minUsers)) ||
        Number(tier.minUsers) < 1 ||
        !Number.isFinite(Number(tier.price)) ||
        Number(tier.price) < 0 ||
        (tier.maxUsers !== null &&
          tier.maxUsers !== undefined &&
          (!Number.isFinite(Number(tier.maxUsers)) ||
            Number(tier.maxUsers) < Number(tier.minUsers)))
      ) {
        return 'Invalid user-based pricing tier';
      }
    }
  }

  return null;
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);

    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const requestedStatus = searchParams.get('status') || '';
    const auth = await authenticate(request);
    const viewer = auth
      ? await User.findById(auth.sub).select('role isActive').lean()
      : null;
    const isAdmin = Boolean(viewer?.isActive && viewer.role === 'admin');
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get('limit')) || 20),
    );

    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { subtitle: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (type && pricingTypes.includes(type)) {
      filter.pricingType = type;
    }

    if (isAdmin) {
      if (requestedStatus && ['draft', 'published'].includes(requestedStatus))
        filter.status = requestedStatus;
    } else filter.status = 'published';

    const [data, total, published, drafts] = await Promise.all([
      Pricing.find(filter)
        .sort({ order: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Pricing.countDocuments(filter),
      Pricing.countDocuments({ status: 'published' }),
      Pricing.countDocuments({ status: 'draft' }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Pricing plans fetched successfully',
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        total: isAdmin ? await Pricing.countDocuments() : published,
        published,
        drafts: isAdmin ? drafts : 0,
      },
    });
  } catch (error) {
    console.error('GET PRICING ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch pricing plans' },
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

    const validationError = validatePricing(body);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 },
      );
    }

    const slug = createSlug(
      typeof body.slug === 'string' && body.slug.trim() ? body.slug : body.name,
    );

    if (!slug) {
      return NextResponse.json(
        { success: false, message: 'Invalid pricing slug' },
        { status: 400 },
      );
    }

    const existing = await Pricing.findOne({ slug });

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Pricing slug already exists' },
        { status: 409 },
      );
    }

    const pricing = await Pricing.create({
      name: body.name.trim(),
      slug,
      subtitle: body.subtitle || '',
      description: body.description || '',
      pricingType: body.pricingType,
      price: Number(body.price) || 0,
      currency: body.currency || 'BDT',
      yearlyDiscount: Number(body.yearlyDiscount) || 0,
      minUsers: Number(body.minUsers) || 1,
      maxUsers:
        body.maxUsers === '' ||
        body.maxUsers === null ||
        body.maxUsers === undefined
          ? null
          : Number(body.maxUsers),
      tiers: body.tiers || [],
      features: (body.features || [])
        .filter((item: unknown) => typeof item === 'string' && item.trim())
        .map((item: string) => item.trim()),
      customQuote: Boolean(body.customQuote),
      buttonText: body.buttonText || 'Get Started',
      buttonLink: body.buttonLink || '/contact',
      highlighted: Boolean(body.highlighted),
      popular: Boolean(body.popular),
      status: body.status === 'published' ? 'published' : 'draft',
      order: Number(body.order) || 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Pricing plan created successfully',
        data: pricing,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('CREATE PRICING ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to create pricing plan' },
      { status: 500 },
    );
  }
}
