import mongoose, { Schema, Model } from 'mongoose';

import {
  IEmployeeWork,
  IEmployeePresence,
} from '@/app/interfaces/employee-work.interface';

// ============================================
// EMPLOYEE WORK SCHEMA
// ============================================

const EmployeeWorkSchema = new Schema<IEmployeeWork>(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 5000,
    },

    project: {
      type: String,
      trim: true,
      default: '',
      maxlength: 150,
    },

    status: {
      type: String,
      enum: [
        'assigned',
        'accepted',
        'in-progress',
        'on-break',
        'completed',
        'cancelled',
        'declined',
      ],
      default: 'in-progress',
      index: true,
    },

    assignedAt: { type: Date, default: Date.now },
    acceptedAt: { type: Date, default: null },
    estimatedMinutes: { type: Number, min: 1, max: 525600, default: null },
    targetDate: { type: Date, default: null },

    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    activeStartedAt: { type: Date, default: null },

    timeEntries: {
      type: [
        new Schema(
          {
            startedAt: { type: Date, required: true },
            endedAt: { type: Date, default: null },
            durationMinutes: { type: Number, min: 0, default: 0 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },

    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },

    notes: {
      type: String,
      default: '',
      maxlength: 3000,
    },

    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

EmployeeWorkSchema.index({
  employee: 1,
  startedAt: -1,
});

EmployeeWorkSchema.index({
  employee: 1,
  status: 1,
});

EmployeeWorkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
EmployeeWorkSchema.index({ status: 1, createdAt: -1 });

// ============================================
// EMPLOYEE PRESENCE SCHEMA
// ============================================

const EmployeePresenceSchema = new Schema<IEmployeePresence>(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    availability: {
      type: String,
      enum: ['available', 'working', 'on-break', 'offline'],
      default: 'available',
      index: true,
    },

    statusMessage: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },

    lastStatusChange: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// ============================================
// MODELS
// ============================================

const EmployeeWork: Model<IEmployeeWork> =
  mongoose.models.EmployeeWork ||
  mongoose.model<IEmployeeWork>('EmployeeWork', EmployeeWorkSchema);

const EmployeePresence: Model<IEmployeePresence> =
  mongoose.models.EmployeePresence ||
  mongoose.model<IEmployeePresence>('EmployeePresence', EmployeePresenceSchema);

export { EmployeeWork, EmployeePresence };
