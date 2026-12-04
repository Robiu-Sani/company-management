import { NextRequest, NextResponse } from 'next/server';

import connectDB from '@/app/lib/connectDB';
import WebsiteRequest from '@/app/models/Request';
import User from '@/app/models/user';

import { authenticate } from '@/app/utils/auth';
import { sendTelegramMessage } from '@/app/utils/sendTelegramMessage';
import { createDashboardNotification } from '@/app/utils/dashboard-notifications';

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

// ============================================
// GET: ADMIN REQUEST LIST
// ============================================

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const authError = await requireAdmin(request);

    if (authError) return authError;

    const { searchParams } = request.nextUrl;

    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status') || '';
    const contactMethod = searchParams.get('contactMethod') || '';

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get('page') || '1', 10) || 1,
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(searchParams.get('limit') || '12', 10) || 12),
    );

    const sort = searchParams.get('sort') || 'newest';

    if (!['newest', 'oldest'].includes(sort)) {
      return NextResponse.json(
        { success: false, message: 'Invalid sort option.' },
        { status: 400 },
      );
    }

    const allowedStatuses = [
      'pending',
      'contacted',
      'in_progress',
      'completed',
      'cancelled',
    ];

    const allowedContactMethods = ['phone', 'whatsapp', 'email'];

    if (status && !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: 'Invalid status filter.' },
        { status: 400 },
      );
    }

    if (contactMethod && !allowedContactMethods.includes(contactMethod)) {
      return NextResponse.json(
        { success: false, message: 'Invalid contact method filter.' },
        { status: 400 },
      );
    }

    const minBudgetRaw = searchParams.get('minBudget');
    const maxBudgetRaw = searchParams.get('maxBudget');

    const minBudget = minBudgetRaw !== null ? Number(minBudgetRaw) : undefined;

    const maxBudget = maxBudgetRaw !== null ? Number(maxBudgetRaw) : undefined;

    if (
      (minBudget !== undefined &&
        (!Number.isFinite(minBudget) || minBudget < 0)) ||
      (maxBudget !== undefined &&
        (!Number.isFinite(maxBudget) || maxBudget < 0)) ||
      (minBudget !== undefined &&
        maxBudget !== undefined &&
        minBudget > maxBudget)
    ) {
      return NextResponse.json(
        { success: false, message: 'Invalid budget range.' },
        { status: 400 },
      );
    }

    const filter: Record<string, unknown> = {};

    if (status) {
      filter.status = status;
    }

    if (contactMethod) {
      filter.contactMethod = contactMethod;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');

      filter.$or = [
        { websiteName: regex },
        { templateName: regex },
        { message: regex },
        { email: regex },
        { phoneNumber: regex },
      ];
    }

    if (minBudget !== undefined || maxBudget !== undefined) {
      const budgetFilter: Record<string, number> = {};

      if (minBudget !== undefined) {
        budgetFilter.$gte = minBudget;
      }

      if (maxBudget !== undefined) {
        budgetFilter.$lte = maxBudget;
      }

      filter.budget = budgetFilter;
    }

    const skip = (page - 1) * limit;

    const [requests, total] = await Promise.all([
      WebsiteRequest.find(filter)
        .sort({ createdAt: sort === 'newest' ? -1 : 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      WebsiteRequest.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      message: 'Website requests fetched successfully.',
      data: requests,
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
    console.error('GET WEBSITE REQUESTS ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch website requests.' },
      { status: 500 },
    );
  }
}

// ============================================
// POST: CREATE WEBSITE REQUEST
// ============================================

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const {
      websiteName,
      templateName,
      contactMethod,
      phoneNumber,
      email,
      message,
      budget,
    } = body;

    if (
      typeof websiteName !== 'string' ||
      websiteName.trim().length < 2 ||
      websiteName.trim().length > 150
    ) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid website name.' },
        { status: 400 },
      );
    }

    if (
      templateName !== undefined &&
      templateName !== null &&
      (typeof templateName !== 'string' || templateName.trim().length > 150)
    ) {
      return NextResponse.json(
        { success: false, message: 'Invalid template name.' },
        { status: 400 },
      );
    }

    if (!['phone', 'whatsapp', 'email'].includes(contactMethod)) {
      return NextResponse.json(
        { success: false, message: 'Select a valid contact method.' },
        { status: 400 },
      );
    }

    const normalizedPhone =
      typeof phoneNumber === 'string' ? phoneNumber.trim() : '';

    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : '';

    const phoneRegex = /^\+?[0-9\s()-]{7,25}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (contactMethod === 'email' && !emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: 'A valid email address is required.' },
        { status: 400 },
      );
    }

    if (
      ['phone', 'whatsapp'].includes(contactMethod) &&
      !phoneRegex.test(normalizedPhone)
    ) {
      return NextResponse.json(
        { success: false, message: 'A valid phone number is required.' },
        { status: 400 },
      );
    }

    if (normalizedEmail && !emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email address.' },
        { status: 400 },
      );
    }

    if (normalizedPhone && !phoneRegex.test(normalizedPhone)) {
      return NextResponse.json(
        { success: false, message: 'Invalid phone number.' },
        { status: 400 },
      );
    }

    if (
      typeof message !== 'string' ||
      message.trim().length < 5 ||
      message.trim().length > 5000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Project details must be between 5 and 5000 characters.',
        },
        { status: 400 },
      );
    }

    if (
      typeof budget !== 'number' ||
      !Number.isFinite(budget) ||
      budget < 0 ||
      budget > 1000000000
    ) {
      return NextResponse.json(
        { success: false, message: 'Enter a valid budget in BDT.' },
        { status: 400 },
      );
    }

    const websiteRequest = await WebsiteRequest.create({
      websiteName: websiteName.trim(),
      templateName: templateName?.trim() || undefined,
      contactMethod,
      phoneNumber: normalizedPhone || undefined,
      email: normalizedEmail || undefined,
      message: message.trim(),
      budget,
      status: 'pending',
      telegramNotification: 'pending',
    });

    await createDashboardNotification({
      type: 'website_request',
      title: 'New website request',
      message: `${websiteRequest.websiteName}${websiteRequest.email ? ` · ${websiteRequest.email}` : websiteRequest.phoneNumber ? ` · ${websiteRequest.phoneNumber}` : ''}`,
      href: '/dashboard/requests',
      entityId: websiteRequest._id.toString(),
    });

    let telegramSent = false;

    try {
      const telegramResult = await sendTelegramMessage(
        websiteRequest.toObject(),
      );

      websiteRequest.telegramNotification = 'sent';
      websiteRequest.telegramMessageId = telegramResult.messageId;

      await websiteRequest.save();

      telegramSent = true;
    } catch (telegramError) {
      console.error('TELEGRAM NOTIFICATION ERROR:', telegramError);

      websiteRequest.telegramNotification = 'failed';

      await websiteRequest.save().catch((saveError) => {
        console.error('NOTIFICATION STATUS SAVE ERROR:', saveError);
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: telegramSent
          ? 'Your website request has been submitted successfully.'
          : 'Your request was saved, but Telegram notification could not be sent.',
        data: {
          id: websiteRequest._id,
          websiteName: websiteRequest.websiteName,
          status: websiteRequest.status,
          telegramNotification: websiteRequest.telegramNotification,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('CREATE WEBSITE REQUEST ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to submit website request.' },
      { status: 500 },
    );
  }
}
