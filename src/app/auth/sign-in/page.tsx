import { AuthForm } from '../auth-form';
export const metadata = { title: 'sign-in' };
export default function Page() {
  return <AuthForm mode='login' />;
}
