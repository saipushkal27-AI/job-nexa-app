import React, { useState } from 'react';
import { Lock, Mail, User, Briefcase, AlertCircle, CheckCircle2, LogIn, UserPlus, KeyRound } from 'lucide-react';
import { SpatialModal } from '../../spatial/SpatialUI.jsx';
import { loginUser, registerUser, requestPasswordReset, resetPassword } from '../../utils/api.js';

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('jobseeker');
  const [headline, setHeadline] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetRequested, setResetRequested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  React.useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfoMsg('');
    setResetRequested(false);
    setResetToken('');
    setNewPassword('');
  }, [initialMode, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        if (!resetRequested) {
          const res = await requestPasswordReset(email.trim());
          setResetRequested(true);
          if (res.devResetToken) {
            setResetToken(res.devResetToken);
            setInfoMsg(`${res.message} Token auto-filled for local verification.`);
          } else {
            setInfoMsg(res.message);
          }
        } else {
          if (newPassword.length < 8) {
            setSubmitting(false);
            return setError('New password must be at least 8 characters long.');
          }
          const res = await resetPassword({
            email: email.trim(),
            resetToken: resetToken.trim(),
            newPassword
          });
          setMode('login');
          setPassword('');
          setResetRequested(false);
          setInfoMsg(res.message || 'Password updated. Sign in below.');
        }
      } catch (err) {
        setError(err.message || 'Password recovery failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        return setError('Full name must be at least 2 characters.');
      }
      if (password.length < 8) {
        return setError('Password must be at least 8 characters long.');
      }
    }

    setSubmitting(true);
    try {
      const res = mode === 'login'
        ? await loginUser({ email: email.trim(), password })
        : await registerUser({
            name: name.trim(),
            email: email.trim(),
            password,
            role,
            headline: headline.trim()
          });
      onSuccess(res);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SpatialModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        mode === 'login'
          ? 'Sign In to Job Nexa'
          : mode === 'register'
          ? 'Create Your Account'
          : 'Recover Account Password'
      }
      subtitle={
        mode === 'login'
          ? 'Access your saved IT resumes, applications, and job alerts securely.'
          : mode === 'register'
          ? 'Register as a Job Seeker / Student or Private-Sector IT Employer.'
          : 'Request a 15-minute recovery token to set a new password.'
      }
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-xs">
        <div className="flex gap-1 p-1 rounded-xl premium-subtle">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); setInfoMsg(''); }}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              mode === 'login' ? 'btn-royal' : 'premium-text-muted'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); setInfoMsg(''); }}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              mode === 'register' ? 'btn-royal' : 'premium-text-muted'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Register
          </button>
          <button
            type="button"
            onClick={() => { setMode('forgot'); setError(''); setInfoMsg(''); }}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
              mode === 'forgot' ? 'btn-royal' : 'premium-text-muted'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl badge-error flex items-start gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-3 rounded-xl badge-success flex items-start gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Full Name</label>
                <div className="flex items-center gap-2 premium-input rounded-xl px-3 py-2">
                  <User className="w-4 h-4 premium-text-muted shrink-0" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Nair"
                    className="w-full bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold premium-text-secondary block mb-1">Account Type</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full premium-input rounded-xl px-3 py-2 font-semibold"
                >
                  <option value="jobseeker">IT Job Seeker / Student / Fresher</option>
                  <option value="recruiter">IT Employer / Recruiter</option>
                </select>
              </div>

              <div>
                <label className="font-bold premium-text-secondary block mb-1">Headline (Optional)</label>
                <div className="flex items-center gap-2 premium-input rounded-xl px-3 py-2">
                  <Briefcase className="w-4 h-4 premium-text-muted shrink-0" />
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder={role === 'recruiter' ? 'Technical Recruiter' : 'B.Tech CSE Fresher • Python & React'}
                    className="w-full bg-transparent focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="font-bold premium-text-secondary block mb-1">Email Address</label>
            <div className="flex items-center gap-2 premium-input rounded-xl px-3 py-2">
              <Mail className="w-4 h-4 premium-text-muted shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' ? (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold premium-text-secondary">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(''); setInfoMsg(''); }}
                    className="text-[11px] premium-text-link hover:underline font-semibold cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 premium-input rounded-xl px-3 py-2">
                <Lock className="w-4 h-4 premium-text-muted shrink-0" />
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                  className="w-full bg-transparent focus:outline-none"
                />
              </div>
            </div>
          ) : resetRequested ? (
            <>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">Recovery Token</label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste recovery token"
                  className="w-full premium-input rounded-xl px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="font-bold premium-text-secondary block mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full premium-input rounded-xl px-3 py-2"
                />
              </div>
            </>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 btn-royal rounded-xl font-bold cursor-pointer disabled:opacity-50"
          >
            {submitting
              ? 'Processing...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : resetRequested
              ? 'Set New Password'
              : 'Request Recovery Token'}
          </button>
        </form>
      </div>
    </SpatialModal>
  );
}
