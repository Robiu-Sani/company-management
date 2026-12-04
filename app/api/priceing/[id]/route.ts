/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import dbConnect from '@/app/lib/connectDB';
import Pricing from '@/app/models/Pricing';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

type Context = {
  params: Promise<{ id: string }>;
};

const pricingTypes = [
  'monthly',
  'yearly',
  'perperson',
  'userbase',
  'custom',
  'builded',
];

const allowedFields = [
  'name',
  'slug',
  'subtitle',
  'description',
  'pricingType',
  'price',
  'currency',
  'yearlyDiscount',
  'minUsers',
  'maxUsers',
  'tiers',
  'features',
  'customQuote',
  'buttonText',
  'buttonLink',
  'highlighted',
  'popular',
  'status',
  'order',
];

const createSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function validate(body: Record<string, any>) {
  if (!body.name?.trim()) return 'Pricing name is required';

  if (!pricingTypes.includes(body.pricingType)) {
    return 'Invalid pricing type';
  }

  if (!Number.isFinite(Number(body.price)) || Number(body.price) < 0) {
    return 'Invalid price';
  }

  if (
    !Number.isFinite(Number(body.yearlyDiscount)) ||
    Number(body.yearlyDiscount) < 0 ||
    Number(body.yearlyDiscount) > 100
  ) {
    return 'Yearly discount must be between 0 and 100';
  }

  if (!Array.isArray(body.features) || !Array.isArray(body.tiers)) {
    return 'Features and tiers must be arrays';
  }

  if (!['draft', 'published'].includes(body.status)) {
    return 'Invalid pricing status';
  }

  for (const tier of body.tiers) {
    if (
      !Number.isFinite(Number(tier.minUsers)) ||
      Number(tier.minUsers) < 1 ||
      !Number.isFinite(Number(tier.price)) ||
      Number(tier.price) < 0 ||
      (tier.maxUsers !== null &&
        tier.maxUsers !== undefined &&
        tier.maxUsers !== '' &&
        (!Number.isFinite(Number(tier.maxUsers)) ||
          Number(tier.maxUsers) < Number(tier.minUsers)))
    ) {
      return 'Invalid pricing tier';
    }
  }

  return null;
}

export async function GET(request: NextRequest, { params }: Context) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid pricing ID' },
        { status: 400 },
      );
    }

    const pricing = await Pricing.findById(id).lean();

    if (!pricing) {
      return NextResponse.json(
        { success: false, message: 'Pricing plan not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pricing plan fetched successfully',
      data: pricing,
    });
  } catch (error) {
    console.error('GET PRICING ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to fetch pricing plan' },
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
        { success: false, message: 'Invalid pricing ID' },
        { status: 400 },
      );
    }

    const body = await request.json();

    const current = await Pricing.findById(id);

    if (!current) {
      return NextResponse.json(
        { success: false, message: 'Pricing plan not found' },
        { status: 404 },
      );
    }

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updateData[field] = body[field];
      }
    }

    if (updateData.name !== undefined) {
      if (typeof updateData.name !== 'string' || !updateData.name.trim()) {
        return NextResponse.json(
          { success: false, message: 'Invalid pricing name' },
          { status: 400 },
        );
      }

      updateData.name = updateData.name.trim();
    }

    if (updateData.slug !== undefined) {
      if (typeof updateData.slug !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Invalid slug' },
          { status: 400 },
        );
      }

      updateData.slug = createSlug(updateData.slug);
    } else if (updateData.name !== undefined) {
      // Keep the existing slug unless the user explicitly changes it.
    }

    const merged = {
      ...current.toObject(),
      ...updateData,
    };

    const validationError = validate(merged);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 },
      );
    }

    if (!merged.slug) {
      return NextResponse.json(
        { success: false, message: 'Invalid pricing slug' },
        { status: 400 },
      );
    }

    const duplicate = await Pricing.findOne({
      slug: merged.slug,
      _id: { $ne: id },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: 'Pricing slug already exists' },
        { status: 409 },
      );
    }

    const pricing = await Pricing.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    return NextResponse.json({
      success: true,
      message: 'Pricing plan updated successfully',
      data: pricing,
    });
  } catch (error) {
    console.error('UPDATE PRICING ERROR:', error);

    if ((error as { code?: number })?.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'Pricing slug already exists' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { success: false, message: 'Failed to update pricing plan' },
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
        { success: false, message: 'Invalid pricing ID' },
        { status: 400 },
      );
    }

    const pricing = await Pricing.findByIdAndDelete(id);

    if (!pricing) {
      return NextResponse.json(
        { success: false, message: 'Pricing plan not found' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pricing plan deleted successfully',
      data: pricing,
    });
  } catch (error) {
    console.error('DELETE PRICING ERROR:', error);

    return NextResponse.json(
      { success: false, message: 'Failed to delete pricing plan' },
      { status: 500 },
    );
  }
}
