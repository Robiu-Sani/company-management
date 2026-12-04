import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { EmployeeWork, EmployeePresence } from '@/app/models/Employee-work';
import { authenticate } from '@/app/utils/auth';

type Context = { params: Promise<{ id: string }> };
const reply = (
  success: boolean,
  message: string,
  data: unknown = null,
  status = 200,
) => NextResponse.json({ success, message, data }, { status });

export async function GET(request: NextRequest, { params }: Context) {
  await connectDB();
  const auth = await authenticate(request);
  if (!auth) return reply(false, 'Authentication required', null, 401);
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id))
    return reply(false, 'Invalid work ID', null, 400);
  const work = (await EmployeeWork.findById(id)
    .populate('employee', 'name email avatar username')
    .lean()) as any;
  if (!work) return reply(false, 'Work record not found', null, 404);
  const actor = await User.findById(auth.sub).select(
    'role isEmployee isEmployeeApproved isActive',
  );
  const ownerId = String(work.employee?._id || work.employee);
  if (
    !actor?.isActive ||
    (actor.role !== 'admin' &&
      (ownerId !== auth.sub || !actor.isEmployee || !actor.isEmployeeApproved))
  )
    return reply(false, 'Access denied', null, 403);
  return reply(true, 'Work record loaded', work);
}

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    await connectDB();
    const auth = await authenticate(request);
    if (!auth) return reply(false, 'Authentication required', null, 401);
    const actor = await User.findById(auth.sub).select(
      'role isEmployee isEmployeeApproved isActive',
    );
    if (!actor?.isActive) return reply(false, 'Account unavailable', null, 403);
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return reply(false, 'Invalid work ID', null, 400);
    const work = await EmployeeWork.findById(id);
    if (!work) return reply(false, 'Work record not found', null, 404);
    const isAdmin = actor.role === 'admin';
    const isOwner = String(work.employee) === auth.sub;
    if (
      !isAdmin &&
      (!isOwner || !actor.isEmployee || !actor.isEmployeeApproved)
    )
      return reply(false, 'Access denied', null, 403);
    const body = await request.json();
    const action = body.action;
    const now = new Date();
    const closeSegment = () => {
      if (!work.activeStartedAt) return;
      const lastIndex = work.timeEntries.length - 1;
      const minutes = Math.max(
        0,
        Math.floor(
          (now.getTime() - new Date(work.activeStartedAt).getTime()) / 60000,
        ),
      );
      if (lastIndex >= 0 && !work.timeEntries[lastIndex].endedAt) {
        work.timeEntries[lastIndex].endedAt = now;
        work.timeEntries[lastIndex].durationMinutes = minutes;
      }
      work.durationMinutes = (work.durationMinutes || 0) + minutes;
      work.activeStartedAt = null;
    };
    if (action === 'accept' || action === 'decline') {
      if (isAdmin || !isOwner || work.status !== 'assigned')
        return reply(false, 'This assignment cannot be updated', null, 409);
      if (action === 'accept') {
        const estimate = Number(body.estimatedMinutes);
        if (!Number.isInteger(estimate) || estimate < 1 || estimate > 525600)
          return reply(false, 'Enter an estimate in minutes', null, 400);
        work.status = 'accepted';
        work.acceptedAt = now;
        work.estimatedMinutes = estimate;
      } else work.status = 'declined';
    } else if (action === 'start') {
      if (isAdmin || !isOwner || work.status !== 'accepted')
        return reply(
          false,
          'Only an accepted assignment can be started',
          null,
          409,
        );
      const active = await EmployeeWork.exists({
        employee: work.employee,
        status: { $in: ['in-progress', 'on-break'] },
        _id: { $ne: work._id },
      });
      if (active)
        return reply(
          false,
          'Pause or finish your current task first',
          null,
          409,
        );
      work.status = 'in-progress';
      work.startedAt = now;
      work.activeStartedAt = now;
      work.timeEntries.push({ startedAt: now, durationMinutes: 0 });
      await EmployeePresence.findOneAndUpdate(
        { employee: work.employee },
        {
          $set: {
            availability: 'working',
            statusMessage: `Working on ${work.title}`,
            lastStatusChange: now,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    } else if (
      action === 'pause' ||
      action === 'resume' ||
      action === 'complete' ||
      action === 'cancel'
    ) {
      if (!isOwner && !isAdmin) return reply(false, 'Access denied', null, 403);
      if (action === 'pause') {
        if (work.status !== 'in-progress')
          return reply(false, 'Only active work can be paused', null, 409);
        closeSegment();
        work.status = 'on-break';
        await EmployeePresence.findOneAndUpdate(
          { employee: work.employee },
          {
            $set: {
              availability: 'on-break',
              statusMessage: `Paused: ${work.title}`,
              lastStatusChange: now,
            },
          },
          { upsert: true },
        );
      } else if (action === 'resume') {
        if (work.status !== 'on-break')
          return reply(false, 'Only paused work can resume', null, 409);
        work.status = 'in-progress';
        work.activeStartedAt = now;
        work.timeEntries.push({ startedAt: now, durationMinutes: 0 });
        await EmployeePresence.findOneAndUpdate(
          { employee: work.employee },
          {
            $set: {
              availability: 'working',
              statusMessage: `Working on ${work.title}`,
              lastStatusChange: now,
            },
          },
          { upsert: true },
        );
      } else {
        if (
          !['in-progress', 'on-break', 'accepted', 'assigned'].includes(
            work.status,
          )
        )
          return reply(false, 'This work is already closed', null, 409);
        if (work.status === 'in-progress') closeSegment();
        work.status = action === 'complete' ? 'completed' : 'cancelled';
        work.endedAt = now;
        if (
          action === 'cancel' &&
          work.status === 'cancelled' &&
          work.activeStartedAt
        )
          closeSegment();
        const other = await EmployeeWork.exists({
          employee: work.employee,
          status: { $in: ['in-progress', 'on-break'] },
          _id: { $ne: work._id },
        });
        if (!other)
          await EmployeePresence.findOneAndUpdate(
            { employee: work.employee },
            {
              $set: {
                availability: 'available',
                statusMessage: '',
                lastStatusChange: now,
              },
            },
            { upsert: true },
          );
      }
    } else if (isAdmin) {
      for (const field of [
        'title',
        'description',
        'project',
        'notes',
      ] as const) {
        if (body[field] !== undefined) {
          if (typeof body[field] !== 'string')
            return reply(false, `Invalid ${field}`, null, 400);
          const value = body[field].trim();
          if (field === 'title' && value.length < 2)
            return reply(
              false,
              'Title must be at least 2 characters',
              null,
              400,
            );
          work.set(field, value);
        }
      }
      if (body.targetDate !== undefined) {
        const date = body.targetDate ? new Date(body.targetDate) : null;
        if (date && Number.isNaN(date.getTime()))
          return reply(false, 'Invalid target date', null, 400);
        work.targetDate = date;
      }
    } else return reply(false, 'Invalid action', null, 400);
    await work.save();
    return reply(true, 'Work updated', work);
  } catch (error) {
    console.error('PATCH EMPLOYEE WORK ERROR:', error);
    return reply(false, 'Could not update this work item', null, 500);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  await connectDB();
  const auth = await authenticate(request);
  if (!auth) return reply(false, 'Authentication required', null, 401);
  const admin = await User.findById(auth.sub).select('role isActive');
  if (!admin?.isActive || admin.role !== 'admin')
    return reply(false, 'Admin access required', null, 403);
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id))
    return reply(false, 'Invalid work ID', null, 400);
  const result = await EmployeeWork.findByIdAndDelete(id);
  return result
    ? reply(true, 'Work record deleted')
    : reply(false, 'Work record not found', null, 404);
}
