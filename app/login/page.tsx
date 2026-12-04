import AuthForm from '@/app/components/auth-form';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AUTH_COOKIE_NAME, verifyToken } from '@/app/utils/auth';

export default async function LoginPage() {
  const accessToken = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  const auth = accessToken ? await verifyToken(accessToken) : null;
  if (auth) redirect(auth.role === 'admin' ? '/dashboard' : '/profile');

  return <AuthForm mode="login" />;
}
