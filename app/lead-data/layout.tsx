import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AUTH_COOKIE_NAME, verifyToken } from '@/app/utils/auth';
import User from '@/app/models/user';
import { ProfileAppShell } from '@/app/profile/profile-app-shell';

export default async function EmployeeLeadLayout({ children }: { children: ReactNode }) {
  const accessToken = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const auth = accessToken ? await verifyToken(accessToken) : null;
  if (!auth) redirect('/login');
  if (auth.role !== 'user') redirect('/dashboard/lead-data');

  const employee = await User.findById(auth.sub)
    .select('isEmployee isEmployeeApproved')
    .lean();
  if (!employee?.isEmployee || !employee.isEmployeeApproved) redirect('/profile');

  return <ProfileAppShell isEmployee>{children}</ProfileAppShell>;
}
