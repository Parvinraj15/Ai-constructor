import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestPasswordReset } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_FORMAT_PATTERN = /^\+?[\d\s\-()]{10,18}$/;

export default function AuthPage({ initialMode = 'login' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, login, register, enterLayoutPreview } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'idle', text: '' });
  const [showPreviewOption, setShowPreviewOption] = useState(false);

  const [values, setValues] = useState({
    full_name: '',
    phone: '',
    email: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    setMode(initialMode);
    setShowPassword(false);
    setShowConfirm(false);
    setFeedback({ type: 'idle', text: '' });
    setShowPreviewOption(false);
    setErrors({});
    setValues({
      full_name: '',
      phone: '',
      email: '',
      password: '',
      confirm_password: '',
    });

    const titleMap = {
      login: 'Login | Vivega Builders',
      register: 'Get Started | Vivega Builders',
      forgot: 'Reset Password | Vivega Builders',
    };
    document.title = titleMap[initialMode] || 'Account | Vivega Builders';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [initialMode]);

  const validateField = (field, rawVal, allValues = values) => {
    const val = rawVal.trim();

    if (field === 'full_name') {
      if (!/^[A-Za-z][A-Za-z\s.'-]{1,}$/.test(val)) {
        return 'Type correctly: Enter your full name using letters only (e.g., Arjun Sharma).';
      }
    }

    if (field === 'phone') {
      const digits = val.replace(/\D/g, '');
      if (!PHONE_FORMAT_PATTERN.test(val) || digits.length < 10 || digits.length > 15) {
        return 'Type correctly: Enter 10 to 15 digits with optional + country code (e.g., +91 98765 43210).';
      }
    }

    if (field === 'email') {
      if (!EMAIL_PATTERN.test(val)) {
        return 'Type correctly: Enter a valid email format like arjun@builders.com.';
      }
    }

    if (field === 'password') {
      if (mode === 'register') {
        const strongEnough =
          rawVal.length >= 8 &&
          /[A-Z]/.test(rawVal) &&
          /[a-z]/.test(rawVal) &&
          /\d/.test(rawVal);
        if (!strongEnough) {
          return 'Type correctly: Use 8+ characters with at least 1 uppercase letter, 1 lowercase letter, and 1 number (e.g., Builder@2026).';
        }
      } else if (rawVal.length < 8) {
        return 'Type correctly: Enter your password (minimum 8 characters).';
      }
    }

    if (field === 'confirm_password' && mode === 'register') {
      if (!rawVal || rawVal !== allValues.password) {
        return 'Type correctly: Passwords do not match — re-type the exact password entered above.';
      }
    }

    return '';
  };

  const handleFieldChange = (field, nextVal) => {
    const nextValues = { ...values, [field]: nextVal };
    setValues(nextValues);

    if (errors[field]) {
      const msg = validateField(field, nextVal, nextValues);
      if (!msg) {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    }

    if (field === 'password' && errors.confirm_password && mode === 'register') {
      const confirmMsg = validateField('confirm_password', nextValues.confirm_password, nextValues);
      if (!confirmMsg) {
        setErrors((prev) => ({ ...prev, confirm_password: '' }));
      }
    }
  };

  const handleFieldBlur = (field) => {
    const msg = validateField(field, values[field], values);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: 'idle', text: '' });
    setShowPreviewOption(false);

    const fieldsToCheck =
      mode === 'register'
        ? ['full_name', 'phone', 'email', 'password', 'confirm_password']
        : mode === 'forgot'
          ? ['email']
          : ['email', 'password'];

    const nextErrors = {};
    for (const field of fieldsToCheck) {
      nextErrors[field] = validateField(field, values[field], values);
    }
    setErrors(nextErrors);

    const firstInvalid = fieldsToCheck.find((f) => Boolean(nextErrors[f]));
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await login({
          email: values.email.trim(),
          password: values.password,
        });
        navigate(redirectTarget, { replace: true });
      } else if (mode === 'register') {
        const res = await register({
          full_name: values.full_name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          password: values.password,
        });
        if (res?.access_token || res?.token) {
          navigate(redirectTarget, { replace: true });
        } else {
          setFeedback({
            type: 'success',
            text: res?.message || 'Account created! You can now sign in with your credentials.',
          });
          navigate('/login');
        }
      } else {
        const res = await requestPasswordReset({ email: values.email.trim() });
        setFeedback({
          type: 'success',
          text:
            res?.message ||
            'Password reset instructions were dispatched via configured backend mail.',
        });
      }
    } catch (err) {
      const backendOrDbUnavailable =
        err?.isNetworkError || err?.status === 404 || err?.status === 503;
      setFeedback({
        type: 'error',
        text: err?.isNetworkError || err?.status === 404
          ? 'Backend API (/api) is not running or unreachable. Ensure Flask (backend/run.py) is started and MySQL credentials are configured in .env.'
          : err?.message || 'Authentication failed. Please review your credentials.',
      });
      if (backendOrDbUnavailable && mode !== 'forgot') {
        setShowPreviewOption(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLaunchPreview = () => {
    enterLayoutPreview({
      full_name: values.full_name.trim() || 'Stage 2 Preview User',
      email: values.email.trim() || 'engineer@builders.local',
      phone: values.phone.trim(),
    });
    navigate(redirectTarget, { replace: true });
  };

  const fieldRingClass = (field) =>
    errors[field]
      ? 'border-red-600 focus:border-red-600'
      : values[field] && !validateField(field, values[field], values)
        ? 'border-emerald-600'
        : 'border-stone-300';

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="blueprint-grid flex min-h-[100dvh] items-center justify-center bg-surface px-4 pb-16 pt-28 sm:px-6"
    >
      <motion.section
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        aria-labelledby="auth-heading"
        className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl sm:p-10"
      >
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg text-sm font-semibold text-navy transition-colors hover:text-orange-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <span className="rounded-full bg-navy px-3 py-1 font-mono text-[0.7rem] font-semibold text-orange">
            JWT Auth Portal
          </span>
        </div>

        {/* Mode Switcher */}
        {mode !== 'forgot' ? (
          <div className="mt-6 flex rounded-xl bg-surface p-1">
            <Link
              to="/login"
              className={`flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-navy text-white shadow-sm'
                  : 'text-ink-muted hover:text-navy'
              }`}
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              <span>Login</span>
            </Link>
            <Link
              to="/register"
              className={`flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-navy text-white shadow-sm'
                  : 'text-ink-muted hover:text-navy'
              }`}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Get Started</span>
            </Link>
          </div>
        ) : (
          <div className="mt-6">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-hover hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        )}

        <h1 id="auth-heading" className="mt-6 font-display text-2xl font-extrabold text-navy">
          {mode === 'login'
            ? 'Sign In to Vivega Builders'
            : mode === 'register'
              ? 'Create Your Project Account'
              : 'Reset Account Password'}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {mode === 'login'
            ? 'Authenticate to access your protected dashboard, projects, cost estimates, and delay predictions.'
            : mode === 'register'
              ? 'Follow the guided input formats below to register your construction management account.'
              : 'Enter your registered email address to request a password reset link once SMTP is configured.'}
        </p>

        <form
          ref={formRef}
          key={mode}
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-4"
        >
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-fullname" className="block text-sm font-semibold text-navy">
                  Full Name <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                <input
                  id="auth-fullname"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  value={values.full_name}
                  onChange={(e) => handleFieldChange('full_name', e.target.value)}
                  onBlur={() => handleFieldBlur('full_name')}
                  aria-invalid={errors.full_name ? 'true' : undefined}
                  aria-describedby={errors.full_name ? 'auth-fullname-err' : 'auth-fullname-hint'}
                  placeholder="e.g., Arjun Sharma (letters and spaces only)"
                  className={`mt-1.5 block min-h-[48px] w-full rounded-xl border bg-white px-4 text-base text-ink transition-colors ${fieldRingClass('full_name')}`}
                />
                {errors.full_name ? (
                  <p
                    id="auth-fullname-err"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.full_name}</span>
                  </p>
                ) : (
                  <p id="auth-fullname-hint" className="mt-1 text-xs text-ink-muted">
                    Format: First and last name without numbers (e.g., Arjun Sharma).
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="auth-phone" className="block text-sm font-semibold text-navy">
                  Phone Number <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                <input
                  id="auth-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  value={values.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  onBlur={() => handleFieldBlur('phone')}
                  aria-invalid={errors.phone ? 'true' : undefined}
                  aria-describedby={errors.phone ? 'auth-phone-err' : 'auth-phone-hint'}
                  placeholder="e.g., +91 98765 43210 (10-15 digits)"
                  className={`mt-1.5 block min-h-[48px] w-full rounded-xl border bg-white px-4 text-base text-ink transition-colors ${fieldRingClass('phone')}`}
                />
                {errors.phone ? (
                  <p
                    id="auth-phone-err"
                    className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.phone}</span>
                  </p>
                ) : (
                  <p id="auth-phone-hint" className="mt-1 text-xs text-ink-muted">
                    Format: 10–15 numeric digits (e.g., +91 98765 43210).
                  </p>
                )}
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold text-navy">
              Email Address <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={values.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              onBlur={() => handleFieldBlur('email')}
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'auth-email-err' : 'auth-email-hint'}
              placeholder="e.g., engineer@builders.com"
              className={`mt-1.5 block min-h-[48px] w-full rounded-xl border bg-white px-4 text-base text-ink transition-colors ${fieldRingClass('email')}`}
            />
            {errors.email ? (
              <p
                id="auth-email-err"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            ) : (
              <p id="auth-email-hint" className="mt-1 text-xs text-ink-muted">
                Format: Must contain @ and domain (e.g., name@builders.com).
              </p>
            )}
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="auth-password" className="block text-sm font-semibold text-navy">
                  Password <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                {mode === 'login' && (
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-orange-hover hover:underline"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>

              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  minLength={8}
                  required
                  value={values.password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  onBlur={() => handleFieldBlur('password')}
                  aria-invalid={errors.password ? 'true' : undefined}
                  aria-describedby={errors.password ? 'auth-password-err' : 'auth-password-hint'}
                  placeholder={
                    mode === 'register'
                      ? 'Min 8 chars: 1 uppercase, 1 lowercase & 1 number'
                      : 'Enter your password (minimum 8 characters)'
                  }
                  className={`block min-h-[48px] w-full rounded-xl border bg-white pl-4 pr-12 text-base text-ink transition-colors ${fieldRingClass('password')}`}
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-1.5 my-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-500 hover:bg-surface hover:text-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p
                  id="auth-password-err"
                  className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.password}</span>
                </p>
              ) : (
                <p id="auth-password-hint" className="mt-1 text-xs text-ink-muted">
                  {mode === 'register'
                    ? 'Example valid format: Builder@2026 (8+ chars, uppercase, lowercase, digit).'
                    : 'Minimum 8 characters.'}
                </p>
              )}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-confirm" className="block text-sm font-semibold text-navy">
                Confirm Password <span aria-hidden="true" className="text-red-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-confirm"
                  name="confirm_password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={values.confirm_password}
                  onChange={(e) => handleFieldChange('confirm_password', e.target.value)}
                  onBlur={() => handleFieldBlur('confirm_password')}
                  aria-invalid={errors.confirm_password ? 'true' : undefined}
                  aria-describedby={
                    errors.confirm_password ? 'auth-confirm-err' : 'auth-confirm-hint'
                  }
                  placeholder="Re-type the exact same password above"
                  className={`block min-h-[48px] w-full rounded-xl border bg-white pl-4 pr-12 text-base text-ink transition-colors ${fieldRingClass('confirm_password')}`}
                />
                <button
                  type="button"
                  aria-pressed={showConfirm}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="absolute inset-y-0 right-1.5 my-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-500 hover:bg-surface hover:text-navy"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirm_password ? (
                <p
                  id="auth-confirm-err"
                  className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.confirm_password}</span>
                </p>
              ) : (
                <p id="auth-confirm-hint" className="mt-1 text-xs text-ink-muted">
                  Must match your chosen password exactly.
                </p>
              )}
            </div>
          )}

          {/* Live Feedback */}
          <div aria-live="polite">
            {feedback.type === 'success' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{feedback.text}</span>
              </div>
            )}
            {feedback.type === 'error' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
                <div>
                  <p>{feedback.text}</p>
                  {mode === 'login' && !showPreviewOption && (
                    <p className="mt-1">
                      Haven&apos;t registered this email yet?{' '}
                      <Link to="/register" className="font-bold text-navy underline hover:text-orange-hover">
                        Create an account in Get Started
                      </Link>
                      .
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-orange px-5 py-3 text-base font-bold text-navy shadow-md shadow-orange/25 transition-colors hover:bg-orange-hover disabled:cursor-not-allowed disabled:opacity-65"
          >
            {mode === 'forgot' && <KeyRound className="h-4 w-4" aria-hidden="true" />}
            <span>
              {isSubmitting
                ? 'Connecting...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Request Password Reset'}
            </span>
          </button>

          {/* Fallback Layout Preview shown only when backend/DB is unreachable */}
          {showPreviewOption && mode !== 'forgot' && (
            <div className="rounded-xl border border-stone-200 bg-surface p-4">
              <div className="flex items-start gap-2 text-xs text-ink-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
                <span>
                  Backend API / MySQL database is unreachable right now. You can inspect the UI
                  layout without database persistence:
                </span>
              </div>
              <button
                type="button"
                onClick={handleLaunchPreview}
                className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-navy bg-navy px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-navy-light"
              >
                <LayoutDashboard className="h-4 w-4 text-orange" aria-hidden="true" />
                <span>Open Dashboard Layout Preview</span>
                <ArrowRight className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
              </button>
            </div>
          )}
        </form>
      </motion.section>
    </main>
  );
}
