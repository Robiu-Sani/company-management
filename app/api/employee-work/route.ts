import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

import connectDB from '@/app/lib/connectDB';
import User from '@/app/models/user';
import { authenticate } from '@/app/utils/auth';

import { EmployeeWork, EmployeePresence } from '@/app/models/Employee-work';

import { EmployeeAvailability } from '@/app/interfaces/employee-work.interface';

const sendResponse = (
  success: boolean,
  message: string,
  data: unknown = null,
  statusCode = 200,
) => {
  return NextResponse.json(
    {
      success,
      statusCode,
      message,
      data,
    },
    { status: statusCode },
  );
};

const isValidObjectId = (id: string) => mongoose.Types.ObjectId.isValid(id);

const availabilityValues = ['available', 'working', 'on-break', 'offline'];

// ============================================
// GET: EMPLOYEE WORKS / MONTHLY REPORTS
// ============================================

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(req);
    if (!auth) return sendResponse(false, 'Authentication required', null, 401);
    const actor = await User.findById(auth.sub).select(
      'role isActive isEmployee isEmployeeApproved',
    );
    if (!actor?.isActive)
      return sendResponse(false, 'Account is unavailable', null, 403);

    const params = req.nextUrl.searchParams;

    const employeeId = params.get('employeeId');
    const month = params.get('month');
    const year = params.get('year');

    const page = Math.max(1, Number(params.get('page')) || 1);

    const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 20));

    const view = params.get('view') || 'logs';

    if (view === 'my-work') {
      if (
        actor.role !== 'admin' &&
        (!actor.isEmployee || !actor.isEmployeeApproved)
      )
        return sendResponse(
          false,
          'Approved employee access required',
          null,
          403,
        );
      const work = await EmployeeWork.find({ employee: auth.sub })
        .sort({ createdAt: -1 })
        .lean();
      const presence = await EmployeePresence.findOne({
        employee: auth.sub,
      }).lean();
      return sendResponse(true, 'Your work loaded', { work, presence });
    }
    if (actor.role !== 'admin' && view !== 'monthly')
      return sendResponse(false, 'Admin access required', null, 403);

    if (employeeId && !isValidObjectId(employeeId)) {
      return sendResponse(false, 'Invalid employee ID', null, 400);
    }

    // ========================================
    // EMPLOYEE AVAILABILITY
    // ========================================

    if (view === 'availability') {
      const employeeFilter: Record<string, any> = {
        isEmployee: true,
        isEmployeeApproved: true,
        isActive: true,
        ...(employeeId && {
          _id: new mongoose.Types.ObjectId(employeeId),
        }),
      };

      const employees = await User.find(employeeFilter)
        .select('name email phone avatar username')
        .lean();

      const employeeIds = employees.map((employee) => employee._id);

      const presences = await EmployeePresence.find({
        employee: { $in: employeeIds },
      }).lean();

      const presenceMap = new Map(
        presences.map((item) => [item.employee.toString(), item]),
      );

      const activeWorks = await EmployeeWork.find({
        employee: { $in: employeeIds },
        status: { $in: ['in-progress', 'on-break'] },
      }).lean();
      const activeMap = new Map(
        activeWorks.map((work) => [work.employee.toString(), work]),
      );
      const data = employees.map((employee) => {
        const presence = presenceMap.get(employee._id.toString());

        return {
          employee,
          availability: presence?.availability || 'available',
          statusMessage: presence?.statusMessage || '',
          lastStatusChange: presence?.lastStatusChange || null,
          activeWork: activeMap.get(employee._id.toString()) || null,
        };
      });

      return sendResponse(
        true,
        'Employee availability fetched successfully',
        data,
      );
    }

    // ========================================
    // MONTHLY REPORT
    // ========================================

    if (view === 'monthly') {
      if (
        actor.role !== 'admin' &&
        (!actor.isEmployee || !actor.isEmployeeApproved ||
          (employeeId && employeeId !== auth.sub))
      ) {
        return sendResponse(false, 'Approved employee access required', null, 403);
      }

      const currentDate = new Date();

      const selectedYear = Number(year || currentDate.getUTCFullYear());

      const selectedMonth = Number(month || currentDate.getUTCMonth() + 1);

      if (
        !Number.isInteger(selectedYear) ||
        selectedYear < 2000 ||
        selectedYear > 2100 ||
        !Number.isInteger(selectedMonth) ||
        selectedMonth < 1 ||
        selectedMonth > 12
      ) {
        return sendResponse(false, 'Invalid month or year', null, 400);
      }

      const startDate = new Date(Date.UTC(selectedYear, selectedMonth - 1, 1));

      const endDate = new Date(Date.UTC(selectedYear, selectedMonth, 1));

      const match: Record<string, unknown> = {
        $or: [
          { createdAt: { $gte: startDate, $lt: endDate } },
          { startedAt: { $lt: endDate }, endedAt: { $gte: startDate } },
          { activeStartedAt: { $lt: endDate } },
        ],
      };

      if (employeeId) {
        match.employee = new mongoose.Types.ObjectId(employeeId);
      } else if (actor.role !== 'admin') {
        match.employee = new mongoose.Types.ObjectId(auth.sub);
      }

      const reportWorks = await EmployeeWork.find(match)
        .populate('employee', 'name email avatar')
        .lean();
      const reportMap = new Map<string, any>();
      for (const item of reportWorks as any[]) {
        const emp = item.employee;
        if (!emp) continue;
        const key = String(emp._id);
        const report = reportMap.get(key) || {
          employee: key,
          employeeName: emp.name,
          employeeEmail: emp.email,
          employeeAvatar: emp.avatar,
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0,
          cancelledTasks: 0,
          totalMinutes: 0,
          dailyBreakdown: {} as Record<string, number>,
        };
        const assignedAt = new Date(item.assignedAt || item.createdAt);
        const endedAt = item.endedAt ? new Date(item.endedAt) : null;
        if (assignedAt >= startDate && assignedAt < endDate)
          report.totalTasks++;
        if (
          item.status === 'completed' &&
          endedAt &&
          endedAt >= startDate &&
          endedAt < endDate
        )
          report.completedTasks++;
        if (
          ['assigned', 'accepted', 'in-progress', 'on-break'].includes(
            item.status,
          ) &&
          assignedAt >= startDate &&
          assignedAt < endDate
        )
          report.pendingTasks++;
        if (
          ['cancelled', 'declined'].includes(item.status) &&
          endedAt &&
          endedAt >= startDate &&
          endedAt < endDate
        )
          report.cancelledTasks++;
        for (const entry of item.timeEntries || []) {
          const begin = new Date(entry.startedAt);
          const finish = new Date(
            entry.endedAt || (item.activeStartedAt ? new Date() : begin),
          );
          let cursor = new Date(Math.max(begin.getTime(), startDate.getTime()));
          const clippedEnd = new Date(
            Math.min(finish.getTime(), endDate.getTime()),
          );
          while (cursor < clippedEnd) {
            const next = new Date(
              Date.UTC(
                cursor.getUTCFullYear(),
                cursor.getUTCMonth(),
                cursor.getUTCDate() + 1,
              ),
            );
            const segmentEnd = new Date(
              Math.min(next.getTime(), clippedEnd.getTime()),
            );
            const mins = Math.max(
              0,
              Math.floor((segmentEnd.getTime() - cursor.getTime()) / 60000),
            );
            const day = cursor.toISOString().slice(0, 10);
            report.dailyBreakdown[day] =
              (report.dailyBreakdown[day] || 0) + mins;
            report.totalMinutes += mins;
            cursor = segmentEnd;
          }
        }
        if (
          !item.timeEntries?.length &&
          item.durationMinutes > 0 &&
          item.startedAt
        ) {
          const begin = new Date(item.startedAt);
          const finish = new Date(
            item.endedAt ||
              new Date(begin.getTime() + item.durationMinutes * 60000),
          );
          let cursor = new Date(Math.max(begin.getTime(), startDate.getTime()));
          const clippedEnd = new Date(
            Math.min(finish.getTime(), endDate.getTime()),
          );
          while (cursor < clippedEnd) {
            const next = new Date(
              Date.UTC(
                cursor.getUTCFullYear(),
                cursor.getUTCMonth(),
                cursor.getUTCDate() + 1,
              ),
            );
            const segmentEnd = new Date(
              Math.min(next.getTime(), clippedEnd.getTime()),
            );
            const minutes = Math.max(
              0,
              Math.floor((segmentEnd.getTime() - cursor.getTime()) / 60000),
            );
            const day = cursor.toISOString().slice(0, 10);
            report.dailyBreakdown[day] =
              (report.dailyBreakdown[day] || 0) + minutes;
            report.totalMinutes += minutes;
            cursor = segmentEnd;
          }
        }
        reportMap.set(key, report);
      }
      const reports = [...reportMap.values()].map((report) => ({
        ...report,
        totalHours: Number((report.totalMinutes / 60).toFixed(2)),
        dailyBreakdown: Object.entries(report.dailyBreakdown)
          .map(([date, minutes]) => ({
            date,
            minutes,
            hours: Number((Number(minutes) / 60).toFixed(2)),
          }))
          .sort((a, b) => a.date.localeCompare(b.date)),
      }));
      const summary = reports.reduce(
        (acc, item) => ({
          totalEmployees: acc.totalEmployees + 1,
          totalTasks: acc.totalTasks + item.totalTasks,
          completedTasks: acc.completedTasks + item.completedTasks,
          pendingTasks: acc.pendingTasks + item.pendingTasks,
          cancelledTasks: acc.cancelledTasks + item.cancelledTasks,
          totalMinutes: acc.totalMinutes + item.totalMinutes,
        }),
        {
          totalEmployees: 0,
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0,
          cancelledTasks: 0,
          totalMinutes: 0,
        },
      );

      return sendResponse(
        true,
        'Monthly employee report fetched successfully',
        {
          month: selectedMonth,
          year: selectedYear,
          summary: {
            ...summary,
            totalHours: Number((summary.totalMinutes / 60).toFixed(2)),
          },
          employees: reports,
        },
      );
    }

    // ========================================
    // WORK HISTORY / LOGS
    // ========================================

    const filter: Record<string, unknown> = {};

    if (employeeId) {
      filter.employee = new mongoose.Types.ObjectId(employeeId);
    }

    const status = params.get('status');
    const search = params.get('search')?.trim();

    if (status) {
      if (
        ![
          'assigned',
          'accepted',
          'in-progress',
          'on-break',
          'completed',
          'cancelled',
          'declined',
        ].includes(status)
      ) {
        return sendResponse(false, 'Invalid work status', null, 400);
      }

      filter.status = status;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const matchingEmployees = await User.find({
        name: { $regex: escaped, $options: 'i' },
        isEmployee: true,
      }).distinct('_id');
      filter.$or = [
        { title: { $regex: escaped, $options: 'i' } },
        { description: { $regex: escaped, $options: 'i' } },
        { project: { $regex: escaped, $options: 'i' } },
        { employee: { $in: matchingEmployees } },
      ];
    }

    if (month || year) {
      const currentDate = new Date();

      const selectedYear = Number(year || currentDate.getUTCFullYear());

      const selectedMonth = Number(month || currentDate.getUTCMonth() + 1);

      if (
        !Number.isInteger(selectedYear) ||
        selectedYear < 2000 ||
        selectedYear > 2100 ||
        !Number.isInteger(selectedMonth) ||
        selectedMonth < 1 ||
        selectedMonth > 12
      ) {
        return sendResponse(false, 'Invalid month or year', null, 400);
      }

      filter.createdAt = {
        $gte: new Date(Date.UTC(selectedYear, selectedMonth - 1, 1)),
        $lt: new Date(Date.UTC(selectedYear, selectedMonth, 1)),
      };
    }

    const [works, total] = await Promise.all([
      EmployeeWork.find(filter)
        .populate('employee', 'name email avatar username')
        .sort({ startedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      EmployeeWork.countDocuments(filter),
    ]);

    return sendResponse(true, 'Employee work history fetched successfully', {
      works,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error('EMPLOYEE WORK GET ERROR:', error);

    return sendResponse(false, 'Failed to fetch employee work data', null, 500);
  }
}

// ============================================
// POST: START WORK / UPDATE AVAILABILITY
// ============================================

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const auth = await authenticate(req);
    if (!auth) return sendResponse(false, 'Authentication required', null, 401);
    const actor = await User.findById(auth.sub).select(
      'role isActive isEmployee isEmployeeApproved',
    );
    if (!actor?.isActive)
      return sendResponse(false, 'Account is unavailable', null, 403);

    const body = await req.json();

    const { action } = body;
    const isAdmin = actor.role === 'admin';
    if (action === 'assign_work' && !isAdmin)
      return sendResponse(false, 'Admin access required', null, 403);
    if (
      ['start_work', 'availability'].includes(action) &&
      !isAdmin &&
      (!actor.isEmployee || !actor.isEmployeeApproved)
    )
      return sendResponse(
        false,
        'Approved employee access required',
        null,
        403,
      );
    const employeeId =
      isAdmin && action === 'assign_work' ? body.employeeId : auth.sub;

    if (!employeeId || !isValidObjectId(employeeId)) {
      return sendResponse(false, 'Valid employee ID is required', null, 400);
    }

    const employee = await User.findOne({
      _id: employeeId,
      isEmployee: true,
      isEmployeeApproved: true,
      isActive: true,
    }).select('_id name email');

    if (!employee) {
      return sendResponse(
        false,
        'Approved active employee not found',
        null,
        404,
      );
    }

    if (action === 'assign_work') {
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      if (title.length < 2)
        return sendResponse(false, 'A valid work title is required', null, 400);
      const targetDate = body.targetDate ? new Date(body.targetDate) : null;
      if (targetDate && Number.isNaN(targetDate.getTime()))
        return sendResponse(false, 'Invalid target date', null, 400);
      const work = await EmployeeWork.create({
        employee: employeeId,
        assignedBy: auth.sub,
        title,
        description:
          typeof body.description === 'string'
            ? body.description.trim().slice(0, 5000)
            : '',
        project:
          typeof body.project === 'string'
            ? body.project.trim().slice(0, 150)
            : '',
        targetDate,
        status: 'assigned',
        assignedAt: new Date(),
        startedAt: new Date(),
        durationMinutes: 0,
        expiresAt: new Date(Date.now() + 365 * 86400000),
      });
      return sendResponse(true, 'Work assigned', work, 201);
    }

    // ========================================
    // UPDATE AVAILABILITY
    // ========================================

    if (action === 'availability') {
      const availability = body.availability as EmployeeAvailability;

      if (!availabilityValues.includes(availability)) {
        return sendResponse(false, 'Invalid employee availability', null, 400);
      }

      if (availability === 'working') {
        return sendResponse(
          false,
          'Employee working status is managed by work assignments',
          null,
          400,
        );
      }

      const activeWork = await EmployeeWork.exists({
        employee: employeeId,
        status: { $in: ['in-progress', 'on-break'] },
      });

      if (activeWork) {
        return sendResponse(
          false,
          'Complete or cancel the active work before changing availability',
          null,
          409,
        );
      }

      const presence = await EmployeePresence.findOneAndUpdate(
        { employee: employeeId },
        {
          $set: {
            availability,
            statusMessage:
              typeof body.statusMessage === 'string'
                ? body.statusMessage.trim().slice(0, 300)
                : '',
            lastStatusChange: new Date(),
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );

      return sendResponse(
        true,
        'Employee availability updated successfully',
        presence,
      );
    }

    // ========================================
    // START NEW WORK
    // ========================================

    if (action === 'start_work') {
      const { title, description, project, notes } = body;

      if (typeof title !== 'string' || title.trim().length < 2) {
        return sendResponse(false, 'A valid work title is required', null, 400);
      }

      // The server sets work start times so reported hours cannot be backdated by a client.
      const startDate = new Date();

      const presence = await EmployeePresence.findOne({
        employee: employeeId,
      });

      if (presence && presence.availability !== 'available') {
        return sendResponse(
          false,
          'Employee is not available for a new task',
          {
            availability: presence.availability,
          },
          409,
        );
      }

      const activeWork = await EmployeeWork.exists({
        employee: employeeId,
        status: { $in: ['in-progress', 'on-break'] },
      });

      if (activeWork) {
        return sendResponse(
          false,
          'Employee already has an active task',
          null,
          409,
        );
      }

      const work = await EmployeeWork.create({
        employee: employeeId,
        title: title.trim(),
        description: typeof description === 'string' ? description.trim() : '',
        project: typeof project === 'string' ? project.trim() : '',
        notes: typeof notes === 'string' ? notes.trim() : '',
        status: 'in-progress',
        startedAt: startDate,
        activeStartedAt: startDate,
        acceptedAt: startDate,
        assignedAt: startDate,
        timeEntries: [{ startedAt: startDate, durationMinutes: 0 }],
        durationMinutes: 0,
      });

      await EmployeePresence.findOneAndUpdate(
        { employee: employeeId },
        {
          $set: {
            availability: 'working',
            statusMessage: `Working on ${title.trim()}`,
            lastStatusChange: new Date(),
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        },
      );

      return sendResponse(
        true,
        'Employee work started successfully',
        work,
        201,
      );
    }

    return sendResponse(
      false,
      'Invalid action. Use assign_work, start_work or availability',
      null,
      400,
    );
  } catch (error) {
    console.error('EMPLOYEE WORK POST ERROR:', error);

    return sendResponse(
      false,
      'Failed to process employee work request',
      null,
      500,
    );
  }
}
