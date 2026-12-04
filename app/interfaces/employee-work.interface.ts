import { Types } from 'mongoose';

export type EmployeeAvailability =
  'available' | 'working' | 'on-break' | 'offline';

export type EmployeeWorkStatus =
  | 'assigned'
  | 'accepted'
  | 'in-progress'
  | 'on-break'
  | 'completed'
  | 'cancelled'
  | 'declined';

export interface IEmployeeWorkTimeEntry {
  startedAt: Date;
  endedAt?: Date | null;
  durationMinutes: number;
}

export interface IEmployeePresence {
  _id?: Types.ObjectId;
  employee: Types.ObjectId;

  availability: EmployeeAvailability;

  statusMessage?: string;

  lastStatusChange?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IEmployeeWork {
  _id?: Types.ObjectId;

  employee: Types.ObjectId;
  assignedBy?: Types.ObjectId;

  title: string;
  description?: string;

  project?: string;

  status: EmployeeWorkStatus;

  assignedAt?: Date;
  acceptedAt?: Date | null;
  estimatedMinutes?: number;
  targetDate?: Date | null;

  startedAt: Date;
  endedAt?: Date;
  activeStartedAt?: Date | null;

  durationMinutes: number;
  timeEntries: IEmployeeWorkTimeEntry[];

  notes?: string;

  createdAt?: Date;
  updatedAt?: Date;
  expiresAt?: Date;
}

export interface IEmployeeMonthlyReport {
  employee: Types.ObjectId;

  employeeName: string;
  employeeEmail?: string;
  employeeAvatar?: string;

  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  cancelledTasks: number;

  totalMinutes: number;
  totalHours: number;
  dailyBreakdown?: Array<{ date: string; minutes: number; hours: number }>;
}
