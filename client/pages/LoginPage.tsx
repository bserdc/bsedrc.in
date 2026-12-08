import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, LogIn, ShieldCheck } from 'lucide-react';
import type { AuthRole } from '../types';

interface AuthenticatedUser { id: string; email: string | null; full_name: string | null; role: AuthRole; }
interface Props { role: AuthRole; lang: 'hi' | 'en'; onRoleChange: (role: AuthRole) => void; onSuccess: (user: AuthenticatedUser, accessToken: string) => void; onCancel: () => void; }
type LoginResponse = { success: boolean; message?: string; data?: { user?: AuthenticatedUser; session?: { access_token?: string } } };

export function LoginPage({ onSuccess, onCancel }: Props) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const response = await apiFetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: identifier.trim(), password }) });
      const result = (await response.json()) as LoginResponse;
      const user = result.data?.user; const accessToken = result.data?.session?.access_token;
      if (!response.ok || !result.success || !user || !accessToken) { setError(result.message || 'Unable to sign in. Please check your credentials.'); return; }
      onSuccess(user, accessToken);
    } catch { setError('Unable to reach the server. Please try again.'); } finally { setSubmitting(false); }
  };

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020617] px-4 py-10 sm:px-8">
    <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" /><div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />
    <section className="relative grid w-full max-w-[896px] overflow-hidden rounded-[24px] border border-white/80 bg-white shadow-2xl md:min-h-[655px] md:grid-cols-[403px_1fr]">
      <div className="hidden bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 p-10 text-white md:flex md:flex-col md:justify-between"><div><div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-slate-950"><ShieldCheck className="h-6 w-6" /></div><p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300">BSEDRC</p><h1 className="mt-4 text-3xl font-black leading-tight">Secure access to your portal.</h1><p className="mt-4 text-sm leading-6 text-slate-300">Manage examinations, registrations and real-time education services from one trusted platform.</p></div><p className="text-xs text-slate-400">Protected administrative access · Bihar</p></div>
      <div className="p-7 sm:p-10"><button type="button" onClick={onCancel} className="mb-10 text-sm font-semibold text-slate-500 hover:text-slate-900">← Back to website</button><div className="mb-8"><div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-700"><LockKeyhole className="h-5 w-5" /></div><h2 className="text-3xl font-black tracking-tight text-slate-950">Welcome back</h2><p className="mt-2 text-sm text-slate-500">Sign in with your Login ID or email address.</p></div>
        <form onSubmit={submit} className="space-y-5"><label className="block text-sm font-bold text-slate-700">Login ID / Email<input autoFocus type="text" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="name@example.com" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /></label><label className="block text-sm font-bold text-slate-700">Password<div className="relative mt-2"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-12 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></label>{error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}<button type="submit" disabled={submitting} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60"><LogIn className="h-4 w-4" />{submitting ? 'Signing in...' : 'Sign in securely'}{!submitting && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />}</button></form><p className="mt-7 text-center text-xs text-slate-400">Your role and access permissions are detected automatically.</p></div>
    </section></main>;
}
import { apiFetch } from '../services/api';
