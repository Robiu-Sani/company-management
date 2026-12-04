import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AUTH_COOKIE_NAME, verifyToken } from '@/app/utils/auth';
import { ProfileAppShell } from '@/app/profile/profile-app-shell';
import User from '@/app/models/user';

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const accessToken = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const auth = accessToken ? await verifyToken(accessToken) : null;
  if (!auth) redirect('/login');
  if (auth.role !== 'user') redirect('/dashboard');
  const user = await User.findById(auth.sub).select('isEmployee isEmployeeApproved').lean();
  const isApprovedEmployee = Boolean(user?.isEmployee && user.isEmployeeApproved);

  return <ProfileAppShell isEmployee={isApprovedEmployee}>{children}</ProfileAppShell>;
}
