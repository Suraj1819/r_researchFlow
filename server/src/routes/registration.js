import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config/index.js';
import { createUserClient, supabaseAdmin } from '../config/supabase.js';

const router = Router();

// Public form endpoint. The application's global limiter still applies.
// Keep limits conservative because the requested verified-email error
// intentionally distinguishes an existing account from a new signup.
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'REGISTRATION_RATE_LIMITED',
      message: 'Too many registration attempts. Please try again later.',
    },
  },
});

const sendError = (res, status, code, message) =>
  res.status(status).json({ error: { code, message } });

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/prepare-registration', registrationLimiter, async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

  if (!email || email.length > 254 || !emailPattern.test(email)) {
    return sendError(res, 400, 'INVALID_EMAIL', 'Enter a valid email address.');
  }

  try {
    // Only the service-role client may call this narrowly scoped RPC.
    const { data: status, error } = await supabaseAdmin.rpc(
      'researchflow_registration_email_status',
      { p_email: email },
    );

    if (error || !['new', 'pending', 'verified'].includes(status)) {
      // Fail closed. Never show verification success if the lookup failed.
      console.error('[registration] Status lookup failed:', error?.code || 'UNEXPECTED_STATUS');
      return sendError(res, 503, 'REGISTRATION_CHECK_FAILED',
        'Unable to check registration status. Please try again.');
    }

    if (status === 'verified') {
      return sendError(res, 409, 'EMAIL_ALREADY_REGISTERED',
        'Email already registered. Please sign in or reset your password.');
    }

    if (status === 'new') {
      // Keep the original browser-side signUp, profile and session flow.
      return res.json({ next: 'signup' });
    }

    // A pending account already has a signup record. Resend its confirmation
    // instead of replacing its password or creating another user.
    const emailRedirectTo = new URL('/verify-email', config.clientOrigin).toString();
    const { error: resendError } = await createUserClient().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo },
    });

    if (resendError) {
      const limited = ['over_email_send_rate_limit', 'over_request_rate_limit'].includes(resendError.code);
      if (limited) {
        return sendError(res, 429, 'VERIFICATION_RATE_LIMITED',
          'Please wait before requesting another verification link. Check your inbox or try again later.');
      }
      console.error('[registration] Verification resend failed:', resendError.code || 'UNKNOWN');
      return sendError(res, 503, 'VERIFICATION_RESEND_FAILED',
        'Unable to request a verification link. Please try again.');
    }

    return res.json({ next: 'verify_email' });
  } catch (err) {
    console.error('[registration] Request failed:', err?.name || 'Error');
    return sendError(res, 503, 'REGISTRATION_UNAVAILABLE',
      'Registration is temporarily unavailable. Please try again.');
  }
});

export default router;
