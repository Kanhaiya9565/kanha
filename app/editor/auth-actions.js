'use server';
import { redirect } from 'next/navigation';
import { authConfigured, checkCredentials, createSession, destroySession } from '../../lib/auth';

export async function login(previousState, formData) {
  if (!authConfigured())
    return { error: 'ADMIN_USERNAME aur ADMIN_PASSWORD .env.local me set karein, phir server restart karein.' };
  const username = String(formData.get('username') || '').trim();
  const password = String(formData.get('password') || '');
  if (!checkCredentials(username, password)) {
    await new Promise(resolve => setTimeout(resolve, 800)); // slow down guessing
    return { error: 'Username ya password galat hai.', username };
  }
  await createSession();
  redirect('/editor');
}

export async function logout() {
  await destroySession();
  redirect('/editor/login');
}
