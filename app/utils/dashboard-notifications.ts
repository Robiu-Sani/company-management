import connectDB from '@/app/lib/connectDB';
import DashboardNotification, {
  type DashboardNotificationType,
} from '@/app/models/DashboardNotification';

const RETENTION_DAYS = 30;

export async function createDashboardNotification(input: {
  type: DashboardNotificationType;
  title: string;
  message: string;
  href: string;
  entityId?: string;
}) {
  try {
    await connectDB();
    await DashboardNotification.create({
      ...input,
      title: input.title.slice(0, 120),
      message: input.message.slice(0, 500),
      href: input.href.slice(0, 300),
      expiresAt: new Date(Date.now() + RETENTION_DAYS * 24 * 60 * 60 * 1000),
    });
  } catch (error) {
    // The event that triggered this notification should still succeed if this write fails.
    console.error('CREATE DASHBOARD NOTIFICATION ERROR:', error);
  }
}
