import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Shield,
  Sparkles,
} from 'lucide-react';
import { ENQUIRY_PRESETS } from '../../data/landingContent';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_PATTERN = /^\+?[\d\s\-()]{10,18}$/;

export default function ContactSection({ prefilledEnquiry }) {
  const shouldReduceMotion = useReducedMotion();
  const formRef = useRef(null);

  const configuredEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim();
  const configuredPhone = import.meta.env.VITE_CONTACT_PHONE?.trim();
  const configuredWhatsApp = import.meta.env.VITE_WHATSAPP_NUMBER?.trim();
  const configuredLocation = import.meta.env.VITE_CONTACT_LOCATION?.trim();
  const hasConfiguredContact = Boolean(
    configuredEmail || configuredPhone || configuredWhatsApp || configuredLocation
  );

  const whatsappDigits = (configuredWhatsApp || '').replace(/\D/g, '');

  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    company_website: '', // honeypot anti-spam trap
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync incoming Portfolio template prefill
  useEffect(() => {
    if (!prefilledEnquiry) return;
    setValues((prev) => ({
      ...prev,
      subject: prefilledEnquiry.subject,
      message: prefilledEnquiry.message,
    }));
    setErrors((prev) => ({ ...prev, subject: '', message: '' }));
    setStatus({
      type: 'info',
      text: `Loaded enquiry template from "${prefilledEnquiry.sourceTitle}". Complete your name, email, and WhatsApp/phone number to send via Email or WhatsApp.`,
    });
  }, [prefilledEnquiry]);

  const validateField = (field, val) => {
    const trimmed = val.trim();
    if (field === 'name') {
      if (!/^[A-Za-z][A-Za-z\s.'-]{1,}$/.test(trimmed)) {
        return 'Type correctly: Enter your full name using at least 2 letters (e.g., Arjun Sharma).';
      }
    }
    if (field === 'email') {
      if (!EMAIL_PATTERN.test(trimmed)) {
        return 'Type correctly: Enter a valid email address like name@builders.com.';
      }
    }
    if (field === 'phone') {
      const digitsOnly = trimmed.replace(/\D/g, '');
      if (!PHONE_DIGITS_PATTERN.test(trimmed) || digitsOnly.length < 10 || digitsOnly.length > 15) {
        return 'Type correctly: Enter a 10 to 15 digit phone or WhatsApp number (e.g., +91 98765 43210).';
      }
    }
    if (field === 'subject') {
      if (trimmed.length < 4) {
        return 'Type correctly: Enter a project subject with at least 4 characters.';
      }
    }
    if (field === 'message') {
      if (trimmed.length < 15) {
        return 'Type correctly: Describe your build scope, location, or area (minimum 15 characters).';
      }
    }
    return '';
  };

  const handleBlur = (field) => {
    const msg = validateField(field, values[field]);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (status.type === 'error') {
      setStatus({ type: 'idle', text: '' });
    }
    if (errors[field]) {
      const msg = validateField(field, val);
      if (!msg) {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    }
  };

  const validateAllFields = () => {
    if (values.company_website.trim() !== '') {
      setStatus({
        type: 'error',
        text: 'Submission blocked by automated spam protection.',
      });
      return false;
    }

    const nextErrors = {
      name: validateField('name', values.name),
      email: validateField('email', values.email),
      phone: validateField('phone', values.phone),
      subject: validateField('subject', values.subject),
      message: validateField('message', values.message),
    };
    setErrors(nextErrors);

    const firstInvalid = Object.keys(nextErrors).find((k) => Boolean(nextErrors[k]));
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return false;
    }
    return true;
  };

  const handlePresetClick = (preset) => {
    setValues((prev) => ({
      ...prev,
      subject: preset.subject,
      message: preset.message,
    }));
    setErrors((prev) => ({ ...prev, subject: '', message: '' }));
    setStatus({
      type: 'info',
      text: `Applied "${preset.label}" enquiry format. Fill your details below to submit.`,
    });
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'idle', text: '' });

    if (!validateAllFields()) return;

    const isVercelHosted =
      typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app');
    const apiBase = isVercelHosted ? '/api' : import.meta.env.VITE_API_BASE_URL || '/api';
    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiBase}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          honeypot: values.company_website,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json()
        : null;

      if (!response.ok || !payload?.sent) {
        throw new Error(
          payload?.error ||
            'Unable to reach the email delivery service right now. Please try again or dispatch via WhatsApp.'
        );
      }

      setStatus({
        type: 'success',
        text: payload.message || 'Your message has been delivered via configured SMTP.',
      });
      setValues({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        company_website: '',
      });
      setErrors({});
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err instanceof Error && err.message && !err.message.includes('Failed to fetch')
            ? err.message
            : 'Unable to send email: backend API (/api/contact) and SMTP credentials are not active yet (implemented in Stage 3 & Stage 9). You can use "Send via WhatsApp" alongside it.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppSend = () => {
    setStatus({ type: 'idle', text: '' });
    if (!validateAllFields()) return;

    const formattedMessage = [
      '*Vivega Builders — Project Enquiry*',
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Phone: ${values.phone.trim()}`,
      `Subject: ${values.subject.trim()}`,
      '',
      values.message.trim(),
    ].join('\n');

    const encoded = encodeURIComponent(formattedMessage);
    const waUrl = whatsappDigits
      ? `https://wa.me/${whatsappDigits}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');

    setStatus({
      type: whatsappDigits ? 'success' : 'info',
      text: whatsappDigits
        ? 'Prepared your WhatsApp construction enquiry. If a new tab did not open automatically, use the button below.'
        : 'Prepared your formatted enquiry for WhatsApp. To route directly to your builder WhatsApp number without picking a contact manually, set VITE_WHATSAPP_NUMBER (with country code, e.g. 919025084941) in the root .env file and restart Vite.',
      actionUrl: waUrl,
      actionLabel: whatsappDigits ? 'Open WhatsApp Chat →' : 'Open WhatsApp Web →',
    });
  };

  return (
    <section id="contact" tabIndex={-1} className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Panel: Unified Email + WhatsApp Builders Desk */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col justify-between rounded-2xl bg-navy p-8 text-white shadow-xl lg:col-span-5 sm:p-10"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange/40 bg-white/5 px-3.5 py-1 text-xs font-bold tracking-wider text-orange uppercase">
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Unified Contact &amp; WhatsApp Desk
              </span>
              <h2 className="section-heading mt-4 font-display font-extrabold text-white">
                Contact &amp; Project Enquiry
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-300 sm:text-base">
                Submit project enquiries directly to our SMTP email pipeline or dispatch a
                structured brief straight to WhatsApp—complete with area, floors, and build
                requirements.
              </p>

              {/* Direct Channel Cards */}
              <div className="mt-8 space-y-3.5">
                {whatsappDigits && (
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                      'Hello Vivega Builders, I would like to enquire about a construction project.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/45 bg-emerald-950/50 p-4 text-white transition-colors hover:bg-emerald-900/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-navy-dark">
                        <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-xs font-semibold tracking-wide text-emerald-300 uppercase">
                          WhatsApp Direct
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-white">
                          {configuredWhatsApp}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-navy-dark">
                      Chat Now
                    </span>
                  </a>
                )}

                {hasConfiguredContact ? (
                  <>
                    {configuredEmail && (
                      <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-4">
                        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-orange" aria-hidden="true" />
                        <div>
                          <div className="text-xs font-semibold text-stone-400 uppercase">
                            Email
                          </div>
                          <a
                            href={`mailto:${configuredEmail}`}
                            className="mt-0.5 block text-sm font-medium text-white hover:text-orange"
                          >
                            {configuredEmail}
                          </a>
                        </div>
                      </div>
                    )}
                    {configuredPhone && (
                      <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-4">
                        <Phone className="mt-0.5 h-5 w-5 shrink-0 text-orange" aria-hidden="true" />
                        <div>
                          <div className="text-xs font-semibold text-stone-400 uppercase">
                            Phone
                          </div>
                          <div className="mt-0.5 text-sm font-medium text-white">
                            {configuredPhone}
                          </div>
                        </div>
                      </div>
                    )}
                    {configuredLocation && (
                      <div className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-4">
                        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange" aria-hidden="true" />
                        <div>
                          <div className="text-xs font-semibold text-stone-400 uppercase">
                            Office / Site Desk
                          </div>
                          <div className="mt-0.5 text-sm font-medium text-white">
                            {configuredLocation}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-white/15 bg-navy-dark/75 p-4 text-xs leading-relaxed text-stone-300">
                    Public contact &amp; WhatsApp credentials (`VITE_WHATSAPP_NUMBER`,
                    `VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_CONTACT_LOCATION`) are
                    not yet configured in `.env`. Once configured, verified desk details appear
                    here automatically.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex items-center gap-2.5 border-t border-white/15 pt-6 text-xs text-stone-300">
              <Shield className="h-4 w-4 shrink-0 text-orange" aria-hidden="true" />
              <span>
                Email and WhatsApp enquiries validate every field and protect against automated
                spam.
              </span>
            </div>
          </motion.div>

          {/* Right Panel: Interactive Contact & WhatsApp Enquiry Form */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-2xl border border-stone-200 bg-surface p-6 shadow-sm sm:p-10 lg:col-span-7"
          >
            <form
              ref={formRef}
              onSubmit={handleEmailSubmit}
              noValidate
              aria-labelledby="contact-form-heading"
              className="space-y-5"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h3 id="contact-form-heading" className="font-display text-2xl font-bold text-navy">
                  Send Enquiry (Email or WhatsApp)
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                  <Sparkles className="h-3.5 w-3.5 text-orange-hover" aria-hidden="true" />
                  <span>Quick Templates Available</span>
                </span>
              </div>

              {/* Quick Enquiry Preset Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-ink-muted">
                  Load enquiry format:
                </span>
                {ENQUIRY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-orange hover:bg-orange/10"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Hidden Honeypot Anti-Spam Input */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="company_website">Leave this field empty</label>
                <input
                  id="company_website"
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.company_website}
                  onChange={(e) => handleChange('company_website', e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-navy"
                  >
                    Full Name <span aria-hidden="true" className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? 'contact-name-err' : undefined}
                    placeholder="e.g., Arjun Sharma (letters only)"
                    className="form-control mt-1.5 block min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-ink shadow-xs transition-colors"
                  />
                  {errors.name && (
                    <p id="contact-name-err" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-navy"
                  >
                    Email Address <span aria-hidden="true" className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    aria-invalid={errors.email ? 'true' : undefined}
                    aria-describedby={errors.email ? 'contact-email-err' : undefined}
                    placeholder="e.g., name@builders.com"
                    className="form-control mt-1.5 block min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-ink shadow-xs transition-colors"
                  />
                  {errors.email && (
                    <p id="contact-email-err" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-semibold text-navy"
                  >
                    Phone / WhatsApp Number{' '}
                    <span aria-hidden="true" className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    enterKeyHint="next"
                    value={values.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    onBlur={() => handleBlur('phone')}
                    aria-invalid={errors.phone ? 'true' : undefined}
                    aria-describedby={errors.phone ? 'contact-phone-err' : undefined}
                    placeholder="e.g., +91 98765 43210 (10-15 digits)"
                    className="form-control mt-1.5 block min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-ink shadow-xs transition-colors"
                  />
                  {errors.phone && (
                    <p id="contact-phone-err" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-semibold text-navy"
                  >
                    Project Subject <span aria-hidden="true" className="text-red-600">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    enterKeyHint="next"
                    value={values.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                    onBlur={() => handleBlur('subject')}
                    aria-invalid={errors.subject ? 'true' : undefined}
                    aria-describedby={errors.subject ? 'contact-subject-err' : undefined}
                    placeholder="e.g., Commercial Cost & Delay Enquiry"
                    className="form-control mt-1.5 block min-h-[48px] w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-ink shadow-xs transition-colors"
                  />
                  {errors.subject && (
                    <p id="contact-subject-err" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.subject}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-navy"
                >
                  Enquiry Details <span aria-hidden="true" className="text-red-600">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  onBlur={() => handleBlur('message')}
                  aria-invalid={errors.message ? 'true' : undefined}
                  aria-describedby={errors.message ? 'contact-message-err' : undefined}
                  placeholder="Include project type, city/location, built-up area (sq.ft), number of floors, and target timeline..."
                  className="form-control mt-1.5 block w-full resize-y rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-ink shadow-xs transition-colors"
                />
                {errors.message && (
                  <p id="contact-message-err" className="mt-1.5 text-xs font-medium text-red-700">
                    {errors.message}
                  </p>
                )}
              </div>

              <div aria-live="polite" className="min-h-[1.25rem]">
                {status.type === 'success' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <div className="space-y-2">
                      <p>{status.text}</p>
                      {status.actionUrl && (
                        <a
                          href={status.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{status.actionLabel || 'Open WhatsApp Chat →'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
                {status.type === 'info' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-orange/40 bg-orange/10 p-3.5 text-sm text-navy">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
                    <div className="space-y-2">
                      <p>{status.text}</p>
                      {status.actionUrl && (
                        <a
                          href={status.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{status.actionLabel || 'Open WhatsApp Web →'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
                {status.type === 'error' && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
                    <span>{status.text}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-orange px-6 py-3 text-base font-bold text-navy shadow-md shadow-orange/25 transition-all hover:bg-orange-hover disabled:cursor-not-allowed disabled:opacity-65 sm:flex-initial"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Sending Email...' : 'Send Email Enquiry'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppSend}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-base font-bold text-white shadow-md shadow-emerald-900/15 transition-all hover:bg-emerald-700 sm:flex-initial"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
