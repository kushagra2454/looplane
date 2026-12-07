import React, { useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useLoopLane } from '../context/LoopLaneContext';
import { isFirebaseConfigured } from '../lib/firebase';
import type { AppRoute } from '../components/Navbar';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
  navigate: (next: AppRoute) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  navigate,
}) => {
  const { signInWithEmail, registerStudent, signInAsDemoRole, notify } = useLoopLane();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [university, setUniversity] = useState('North Campus Institute of Technology');
  const [campus, setCampus] = useState('Main Engineering Campus');
  const [course, setCourse] = useState('B.Tech CSE');
  const [year, setYear] = useState('1st Year');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loginPassword.trim()) {
      setError('Enter your password (demo mode checks email without storing plaintext passwords).');
      return;
    }
    const res = signInWithEmail(loginEmail);
    if (!res.ok) {
      setError(res.error ?? 'Could not sign in.');
      return;
    }
    navigate({ page: 'marketplace' });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (signupPassword.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = registerStudent({
      fullName,
      email: signupEmail,
      university,
      campus,
      course,
      year,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not create account.');
      return;
    }
    navigate({ page: 'verify' });
  };

  const handleGoogleSignIn = () => {
    if (!isFirebaseConfigured) {
      notify(
        'Google Sign-In requires Firebase Authentication credentials in .env. Use Demo Sign-in below for the presentation.',
        'info'
      );
      return;
    }
    notify('Firebase Google Sign-In ready when Firebase SDK is connected.', 'info');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Auth Form */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex gap-2 rounded-xl bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === 'login' ? 'bg-indigo-950 text-white' : 'text-slate-600'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                mode === 'signup' ? 'bg-indigo-950 text-white' : 'text-slate-600'
              }`}
            >
              Create account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <h1 className="font-display text-xl font-extrabold text-slate-900">
                Sign in to LoopLane
              </h1>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student email
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="e.g., demo.buyer@demo-campus.edu.in"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setForgotOpen((o) => !o)}
                    className="text-xs font-semibold text-indigo-900 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>

              {forgotOpen && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 space-y-2">
                  <p className="text-xs font-semibold text-indigo-950">
                    Password reset (Demo preview)
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Enter college email..."
                      className="flex-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        notify(
                          'In production, Firebase sends a password reset link. In Demo Mode, use the quick demo sign-in buttons.',
                          'info'
                        );
                        setForgotOpen(false);
                      }}
                      className="rounded-lg bg-indigo-950 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Send link
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-900"
              >
                <KeyRound className="h-4 w-4 text-lime-400" />
                Sign in
              </button>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                Continue with Google ({isFirebaseConfigured ? 'Configured' : 'Requires Firebase setup'})
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <h1 className="font-display text-xl font-extrabold text-slate-900">
                Create student account
              </h1>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Kabir Patel"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College email *
                  </label>
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="you@college.edu.in"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    University *
                  </label>
                  <input
                    type="text"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Campus *
                  </label>
                  <input
                    type="text"
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course *
                  </label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Year *
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                    <option>Postgraduate</option>
                  </select>
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-950 px-4 py-3 text-sm font-bold text-lime-300 hover:bg-indigo-900"
              >
                <UserPlus className="h-4 w-4" />
                Create demo account &amp; go to verification
              </button>

              <p className="text-xs text-slate-500">
                After registering, you&apos;ll verify your email and submit campus proof.{' '}
                <button
                  type="button"
                  onClick={() => navigate({ page: 'verify' })}
                  className="font-semibold text-indigo-900 underline"
                >
                  Read verification requirements
                </button>
              </p>
            </form>
          )}
        </div>

        {/* Right: Presentation Demo Shortcuts */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-lime-400/70 bg-gradient-to-br from-indigo-950 to-slate-900 p-6 text-white shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-lime-400" />
              <h2 className="font-display text-lg font-bold">
                Presentation Demo Logins
              </h2>
            </div>
            <p className="text-xs text-indigo-100 leading-relaxed">
              For the classroom demo, enter pre-seeded demo sessions without passwords.
              This shortcut is for presentation mode only.
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  signInAsDemoRole('buyer');
                  navigate({ page: 'marketplace' });
                }}
                className="w-full rounded-xl bg-lime-400 px-4 py-3 text-left text-xs font-bold text-slate-950 hover:bg-lime-300"
              >
                Continue as Demo Buyer
                <span className="block font-normal text-slate-800 mt-0.5">
                  Browse listings, save items, chat &amp; test verification
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  signInAsDemoRole('seller', 'demo-seller-neha');
                  navigate({ page: 'chat' });
                }}
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-left text-xs font-bold text-white hover:bg-white/20"
              >
                Continue as Demo Seller (Neha Jain)
                <span className="block font-normal text-indigo-200 mt-0.5">
                  Reply to buyer chats, list items &amp; manage stock
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  signInAsDemoRole('admin');
                  navigate({ page: 'admin' });
                }}
                className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-left text-xs font-bold text-white hover:bg-white/20"
              >
                Continue as Demo Admin
                <span className="block font-normal text-indigo-200 mt-0.5">
                  Review verification queue, reports &amp; campus spots
                </span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
