import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/app/lib/connectDB';
import Lead from '@/app/models/Lead';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

const response = (
  success: boolean,
  message: string,
  data: unknown = null,
  status = 200,
) => NextResponse.json({ success, message, data }, { status });
async function hasLeadAccess(request: NextRequest) {
  const auth = await authenticate(request);
  if (!auth)
    return {
      id: '',
      error: response(false, 'Sign in to manage leads.', null, 401),
    };
  const user = await User.findById(auth.sub)
    .select('role isActive isEmployee isEmployeeApproved')
    .lean();
  const isAdmin = Boolean(user?.isActive && user.role === 'admin');
  const isApprovedEmployee = Boolean(
    user?.isActive && user.role === 'user' && user.isEmployee && user.isEmployeeApproved,
  );
  if (!isAdmin && !isApprovedEmployee)
    return {
      id: '',
      error: response(false, 'Approved employee access required.', null, 403),
      isAdmin: false,
    };
  return { id: auth.sub, error: null, isAdmin };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const auth = await hasLeadAccess(request);
    if (auth.error) return auth.error;
    const params = request.nextUrl.searchParams;
    const page = Math.max(1, Number(params.get('page')) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 50));
    const search = params.get('search')?.trim().slice(0, 100) || '';
    const status = params.get('status') || 'all';
    const consent = params.get('consent') || 'all';
    if (
      status !== 'all' &&
      !['new', 'contacted', 'qualified', 'customer', 'archived'].includes(
        status,
      )
    )
      return response(false, 'Invalid lead status.', null, 400);
    const filter: Record<string, unknown> = {};
    if (status !== 'all') filter.status = status;
    if (consent !== 'all') filter.marketingConsent = consent === 'true';
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = ['name', 'email', 'phone', 'company', 'source'].map(
        (field) => ({ [field]: { $regex: escaped, $options: 'i' } }),
      );
    }
    const [leads, total, newLeads, optedIn] = await Promise.all([
      Lead.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Lead.countDocuments(filter),
      Lead.countDocuments({ ...filter, status: 'new' }),
      Lead.countDocuments({ ...filter, marketingConsent: true }),
    ]);
    return response(true, 'Leads loaded.', {
      leads,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats: { total, new: newLeads, optedIn },
    });
  } catch (error) {
    console.error('GET LEADS ERROR:', error);
    return response(false, 'Could not load leads.', null, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const auth = await hasLeadAccess(request);
    if (auth.error) return auth.error;
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email =
      typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    if (name.length < 2 || name.length > 120)
      return response(false, 'Lead name must be 2-120 characters.', null, 400);
    if (!email && !phone)
      return response(
        false,
        'Add an email address or phone number.',
        null,
        400,
      );
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return response(false, 'Enter a valid email address.', null, 400);
    if (typeof body.marketingConsent !== 'boolean')
      return response(
        false,
        'Choose whether this lead opted in to messages.',
        null,
        400,
      );
    const tags = Array.isArray(body.tags)
      ? body.tags
          .filter((tag: unknown): tag is string => typeof tag === 'string')
          .map((tag: string) => tag.trim().slice(0, 40))
          .filter(Boolean)
          .slice(0, 20)
      : [];
    const lead = await Lead.create({
      name,
      email,
      phone,
      company: String(body.company || '').slice(0, 150),
      source: String(body.source || '').slice(0, 150),
      notes: String(body.notes || '').slice(0, 5000),
      status: [
        'new',
        'contacted',
        'qualified',
        'customer',
        'archived',
      ].includes(body.status)
        ? body.status
        : 'new',
      marketingConsent: body.marketingConsent,
      tags,
    });
    return response(true, 'Lead added.', lead, 201);
  } catch (error) {
    console.error('CREATE LEAD ERROR:', error);
    return response(false, 'Could not add lead.', null, 500);
  }
}
