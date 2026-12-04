import mongoose, { Model, Schema } from 'mongoose';

export type DashboardNotificationType =
  'employee_application' | 'website_request' | 'blog_approval';

export interface IDashboardNotification {
  _id: mongoose.Types.ObjectId;
  type: DashboardNotificationType;
  title: string;
  message: string;
  href: string;
  entityId?: string;
  createdAt: Date;
  expiresAt: Date;
  readAt?: Date | null;
}

const DashboardNotificationSchema = new Schema<IDashboardNotification>(
  {
    type: {
      type: String,
      enum: ['employee_application', 'website_request', 'blog_approval'],
      required: true,
    },
    title: { type: String, required: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 500 },
    href: { type: String, required: true, maxlength: 300 },
    entityId: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now, immutable: true },
    expiresAt: { type: Date, required: true },
    readAt: { type: Date, default: null },
  },
  { versionKey: false },
);

DashboardNotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
DashboardNotificationSchema.index({ readAt: 1, createdAt: -1 });

const DashboardNotification: Model<IDashboardNotification> =
  mongoose.models.DashboardNotification ||
  mongoose.model<IDashboardNotification>(
    'DashboardNotification',
    DashboardNotificationSchema,
  );

export default DashboardNotification;
