import { redirect } from 'next/navigation';
import { isAuthenticated } from '../../../lib/auth';
import LoginForm from './LoginForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Editor login', robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAuthenticated()) redirect('/editor');
  return <section className="login wrap">
    <div className="login-card">
      <span className="eyebrow">ADMIN</span>
      <h1>Editor login</h1>
      <p className="muted">Blog likhne aur edit karne ke liye login karein.</p>
      <LoginForm/>
    </div>
  </section>;
}
