'use client';
import { useActionState } from 'react';
import { login } from '../auth-actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return <form action={action} className="editor-form login-form">
    {state.error && <p className="notice error" role="alert">{state.error}</p>}
    <label>Username<input name="username" required autoComplete="username" autoFocus defaultValue={state.username || ''}/></label>
    <label>Password<input name="password" type="password" required autoComplete="current-password"/></label>
    <button disabled={pending} className="full">{pending ? 'Checking…' : 'Login'}</button>
  </form>;
}
