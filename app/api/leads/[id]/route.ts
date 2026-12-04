import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/app/lib/connectDB';
import Lead from '@/app/models/Lead';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

type Context = { params: Promise<{ id: string }> };
const reply = (success: boolean, message: string, status = 200) =>
  NextResponse.json({ success, message }, { status });
async function allowed(request: NextRequest, includeEmployees = false) {
  const auth = await authenticate(request);
  if (!auth) return false;
  const user = await User.findById(auth.sub)
    .select('role isActive isEmployee isEmployeeApproved')
    .lean();
  return Boolean(
    user?.isActive &&
      (user.role === 'admin' ||
        (includeEmployees && user.role === 'user' && user.isEmployee && user.isEmployeeApproved)),
  );
}

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    await connectDB();
    if (!(await allowed(request, true)))
      return reply(false, 'Approved employee access required.', 403);
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return reply(false, 'Invalid lead ID.', 400);
    const body = await request.json();
    const update: Record<string, unknown> = {};
    for (const field of [
      'name',
      'email',
      'phone',
      'company',
      'source',
      'notes',
    ] as const)
      if (body[field] !== undefined) {
        if (typeof body[field] !== 'string')
          return reply(false, `Invalid ${field}.`, 400);
        update[field] = body[field].trim();
      }
    if (
      update.name !== undefined &&
      (String(update.name).length < 2 || String(update.name).length > 120)
    )
      return reply(false, 'Lead name must be 2-120 characters.', 400);
    if (update.email !== undefined) {
      update.email = String(update.email).toLowerCase();
      if (
        update.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(update.email))
      )
        return reply(false, 'Enter a valid email address.', 400);
    }
    if (body.status !== undefined) {
      if (
        !['new', 'contacted', 'qualified', 'customer', 'archived'].includes(
          body.status,
        )
      )
        return reply(false, 'Invalid lead status.', 400);
      update.status = body.status;
    }
    if (body.marketingConsent !== undefined) {
      if (typeof body.marketingConsent !== 'boolean')
        return reply(false, 'Consent must be true or false.', 400);
      update.marketingConsent = body.marketingConsent;
    }
    if (body.tags !== undefined) {
      if (!Array.isArray(body.tags))
        return reply(false, 'Tags must be a list.', 400);
      update.tags = body.tags
        .filter((tag: unknown): tag is string => typeof tag === 'string')
        .map((tag: string) => tag.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 20);
    }
    const current = await Lead.findById(id).select('email phone');
    if (!current) return reply(false, 'Lead not found.', 404);
    const finalEmail =
      update.email === undefined ? current.email : String(update.email);
    const finalPhone =
      update.phone === undefined ? current.phone : String(update.phone);
    if (!finalEmail && !finalPhone)
      return reply(
        false,
        'Keep an email address or phone number on the lead.',
        400,
      );
    const lead = await Lead.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true },
    );
    if (!lead) return reply(false, 'Lead not found.', 404);
    return NextResponse.json({
      success: true,
      message: 'Lead updated.',
      data: lead,
    });
  } catch (error) {
    console.error('UPDATE LEAD ERROR:', error);
    return reply(false, 'Could not update lead.', 500);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    await connectDB();
    if (!(await allowed(request)))
      return reply(false, 'Administrator access required.', 403);
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return reply(false, 'Invalid lead ID.', 400);
    const lead = await Lead.findByIdAndDelete(id);
    if (!lead) return reply(false, 'Lead not found.', 404);
    return reply(true, 'Lead deleted.');
  } catch (error) {
    console.error('DELETE LEAD ERROR:', error);
    return reply(false, 'Could not delete lead.', 500);
  }
}
