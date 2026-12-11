import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import {
  loginWithEmail,
  registerWithEmail,
  resetPasswordEmail,
  signInWithGooglePopup,
} from '../../services/firebase';
import { ThemeMode } from '../../types/elevate';
import { MOTION_EASE } from '../ui/MotionPrimitives';

type AuthMode = 'login' | 'signup' | 'forgot';

interface AuthPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToLanding: () => void;
  onEnterGuestPreview: () => void;
  onAuthSuccess: () => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

export function AuthPage({
  theme,
  onToggleTheme,
  onBackToLanding,
  onEnterGuestPreview,
  onAuthSuccess,
  onNotify,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const validate = (): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (mode === 'signup' && fullName.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!emailRegex.test(email.trim())) {
      return 'Please enter a valid university or personal email address.';
    }
    if (mode !== 'forgot') {
      if (password.length < 8) {
        return 'Password must be at least 8 characters long.';
      }
      if (mode === 'signup' && password !== confirmPassword) {
        return 'Passwords do not match.';
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const validationErr = validate();
    if (validationErr) {
      setErrorMsg(validationErr);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await registerWithEmail(fullName.trim(), email.trim(), password);
        onNotify(
          'Account created',
          'Continue through the 5-step onboarding to personalize your EngiShape workspace.',
          'success'
        );
        onAuthSuccess();
      } else if (mode === 'login') {
        await loginWithEmail(email.trim(), password);
        onNotify('Welcome back', 'Signed in to your EngiShape workspace.', 'success');
        onAuthSuccess();
      } else {
        await resetPasswordEmail(email.trim());
        setInfoMsg('Password reset link sent. Check your inbox and spam folder.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication > Sign-in method). Use "Continue with Google" below or enter the Preview Workspace.'
        );
      } else if (msg.includes('invalid-credential') || msg.includes('wrong-password') || msg.includes('user-not-found')) {
        setErrorMsg('Incorrect email or password. Please verify your credentials or reset your password.');
      } else if (msg.includes('email-already-in-use')) {
        setErrorMsg('An account with this email already exists. Switch to Sign In.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithGooglePopup();
      onNotify('Signed in with Google', 'Your EngiShape workspace is connected to cloud sync.', 'success');
      onAuthSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Google sign-in popup was closed before completing.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E6F1FA] dark:bg-[#0D1B2A] grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="relative overflow-hidden hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#17324D] via-[#1D4063] to-[#285F91] text-white p-12 flex-col justify-between border-r border-[#26425E]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:34px_34px]"
        />
        <div className="relative z-10">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#CBDCEE] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to EngiShape
          </button>
          <p className="mt-10 font-display text-2xl font-extrabold tracking-tight">EngiShape</p>
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-balance">
            Become a well-rounded engineer, one focused step at a time.
          </h1>
          <p className="mt-4 text-sm text-[#E6F1FA]/85 leading-relaxed">
            Combine Hard Skills, Soft Skills, Leadership judgment, Problem-Solving labs, and personalized AI coaching in one calm workspace.
          </p>
        </div>

        <div className="relative z-10 space-y-3 pt-8 border-t border-white/15">
          {[
            '5-step guided onboarding tailored to your school & major',
            'Interactive exercises across Hard, Soft & Leadership skills',
            'Personalized AI Mentor, Roadmap & Global Opportunity Tracker',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-xs text-[#E6F1FA]">
              <CheckCircle2 className="w-4 h-4 text-[#5BA8E0] shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 nex-hero-atmosphere">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: MOTION_EASE }}
          className="w-full max-w-md bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl p-6 sm:p-8 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <button
              type="button"
              onClick={onBackToLanding}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[11px] font-semibold text-[#17324D] dark:text-[#EAF2FA] hover:border-[#367FB8] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 mb-5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
              {[
                { id: 'signup' as const, label: 'Create Account' },
                { id: 'login' as const, label: 'Sign In' },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className={`relative py-2 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? 'text-white'
                        : 'text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#367FB8]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <h2 className="font-display text-xl font-bold text-[#17324D] dark:text-white">
            {mode === 'signup'
              ? 'Create your EngiShape account'
              : mode === 'login'
              ? 'Sign in to EngiShape'
              : 'Reset your password'}
          </h2>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            {mode === 'signup'
              ? 'Start personalizing your engineering growth journey.'
              : mode === 'login'
              ? 'Access your saved roadmap, skills progress, documents, and portfolio.'
              : 'Enter your email address to receive a password reset link.'}
          </p>

          {mode !== 'forgot' && (
            <div className="mt-5">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] hover:bg-[#E6F1FA] dark:hover:bg-[#1E3650] text-sm font-semibold text-[#17324D] dark:text-white transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-[#367FB8] text-white text-[10px] font-bold flex items-center justify-center">
                  G
                </span>
                Continue with Google
              </button>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#D2E2EF] dark:border-[#26425E]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white dark:bg-[#172C42] text-[#71869A]">
                    or continue with email
                  </span>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Amine Bennani"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE]">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg('');
                      }}
                      className="text-xs font-medium text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71869A] hover:text-[#17324D] dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-confirm" className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71869A] hover:text-[#17324D] dark:hover:text-white"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#367FB8] hover:bg-[#285F91] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {loading
                ? 'Processing...'
                : mode === 'signup'
                ? 'Create Account'
                : mode === 'login'
                ? 'Sign In'
                : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#D2E2EF] dark:border-[#26425E] flex flex-col gap-3 text-center">
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
              {mode === 'signup' ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg('');
                    }}
                    className="font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  New to EngiShape?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setErrorMsg('');
                    }}
                    className="font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                  >
                    Create Account
                  </button>
                </>
              )}
            </p>

            <button
              type="button"
              onClick={onEnterGuestPreview}
              className="text-xs font-medium text-[#71869A] hover:text-[#17324D] dark:text-[#98B0C7] dark:hover:text-white underline-offset-2 hover:underline"
            >
              Continue in Preview Workspace without signing in
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
