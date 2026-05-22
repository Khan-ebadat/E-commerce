'use client';
import React, { useState } from 'react';
import { Mail, ArrowLeft, ArrowRight, Loader2, CheckCircle2, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

type FlowStep = 'forgot' | 'emailSent';

const PasswordResetFlow: React.FC = () => {
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [currentStep, setCurrentStep] = useState<FlowStep>('forgot');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setIsLoading(true);

    try {
      const { error } = await resetPassword(email);
      if (error) {
        setEmailError(error.message);
        setIsLoading(false);
        return;
      }
      setIsLoading(false);
      setCurrentStep('emailSent');
    } catch {
      setEmailError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await resetPassword(email);
    } finally {
      setIsResending(false);
    }
  };

  const handleContinueToLogin = () => {
    setCurrentStep('forgot');
    setEmail('');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {currentStep === 'forgot' ? (
          <>
            {/* Logo/Brand */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl mb-4 shadow-lg shadow-blue-500/40">
                <span className="text-white text-2xl font-bold tracking-tight">K</span>
              </div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Reset password</h1>
              <p className="text-slate-400 mt-1.5 text-sm">
                We&apos;ll send a recovery link to your inbox
              </p>
            </div>

            {/* Card */}
            <div className="bg-white/[0.07] backdrop-blur-xl border border-white/[0.12] rounded-3xl p-8 shadow-2xl shadow-black/40">
              {/* Info box */}
              <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3.5 mb-6">
                <svg className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-blue-300 text-xs leading-relaxed">
                  Enter the email address linked to your Khizr account. Check your spam folder if you don&apos;t see the email in a few minutes.
                </p>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                {/* Email field */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white/[0.07] border border-white/[0.12] rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/60 focus:border-blue-500/60 transition-all text-sm"
                    />
                  </div>
                  {emailError && (
                    <div className="mt-2 flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5">
                      <svg className="w-4 h-4 text-red-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-red-300 text-xs">{emailError}</p>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/30 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending Link...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Reset Link</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Back to login */}
              <div className="mt-6 text-center">
                <button
                  onClick={() => router.push('/login')}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Logo/Brand */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl mb-4 shadow-lg shadow-blue-500/40">
                <span className="text-white text-2xl font-bold tracking-tight">K</span>
              </div>
            </div>

            {/* Success Card */}
            <div className="bg-white/[0.07] backdrop-blur-xl border border-white/[0.12] rounded-3xl p-8 shadow-2xl shadow-black/40 text-center">
              {/* Success icon */}
              <div className="flex items-center justify-center mb-6">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/30 to-emerald-400/10 border border-emerald-500/40 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </div>
                  {/* Pulse ring */}
                  <div className="absolute inset-0 rounded-full border border-emerald-500/30 animate-ping opacity-40" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">Check your email</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-2">
                We&apos;ve sent a password reset link to
              </p>
              <p className="text-white font-medium text-sm mb-6 bg-white/[0.07] border border-white/[0.12] rounded-lg px-4 py-2.5 inline-block">
                {email}
              </p>
              <p className="text-slate-500 text-xs mb-8 leading-relaxed">
                Click the link in the email to reset your password. The link expires in 24 hours.
              </p>

              {/* CTA */}
              <button
                onClick={handleContinueToLogin}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/30 active:scale-[0.98] mb-3"
              >
                <span>Continue to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Resend */}
              <button
                onClick={handleResend}
                disabled={isResending}
                className="w-full flex items-center justify-center gap-2 py-3 bg-white/[0.05] hover:bg-white/[0.10] border border-white/[0.12] text-slate-300 hover:text-white font-medium rounded-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isResending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                <span>{isResending ? 'Resending...' : 'Resend email'}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PasswordResetFlow;
