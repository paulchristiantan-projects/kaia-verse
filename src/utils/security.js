// Shared client-side security & validation helpers.
// Note: client validation improves UX and reduces bad writes, but the real
// enforcement lives in firestore.rules. Never trust the client alone.

// Strip control characters and collapse excessive whitespace. React already
// escapes rendered text (no dangerouslySetInnerHTML in this app), so this is a
// defense-in-depth measure against garbage/abuse rather than the sole XSS guard.
export const sanitizeText = (value = '', maxLen = 2000) => {
  return String(value)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s{3,}/g, '  ')
    .trim()
    .slice(0, maxLen);
};

export const isValidEmail = (email = '') => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(String(email).trim());
};

// Returns { score: 0-4, label, valid, message }
export const checkPasswordStrength = (password = '') => {
  const pwd = String(password);
  const checks = {
    length: pwd.length >= 8,
    lower: /[a-z]/.test(pwd),
    upper: /[A-Z]/.test(pwd),
    number: /\d/.test(pwd),
    symbol: /[^A-Za-z0-9]/.test(pwd)
  };

  const score = Object.values(checks).filter(Boolean).length;
  const valid = checks.length && score >= 3;

  let label = 'Weak';
  if (score >= 5) label = 'Strong';
  else if (score >= 4) label = 'Good';
  else if (score >= 3) label = 'Fair';

  let message = '';
  if (!checks.length) {
    message = 'Use at least 8 characters.';
  } else if (!valid) {
    message = 'Add uppercase, numbers, or symbols to strengthen it.';
  }

  return { score, label, valid, message, checks };
};

// Firebase surfaces raw error codes; map them to safe, generic messages so we
// never leak whether an account exists (prevents user enumeration).
export const friendlyAuthError = (code = '') => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return { title: 'Login Failed', message: 'Incorrect email or password.' };
    case 'auth/email-already-in-use':
      return { title: 'Registration Failed', message: 'That email is already registered.' };
    case 'auth/weak-password':
      return { title: 'Registration Failed', message: 'Please choose a stronger password.' };
    case 'auth/too-many-requests':
      return { title: 'Too Many Attempts', message: 'Too many attempts. Please wait a moment and try again.' };
    case 'auth/network-request-failed':
      return { title: 'Network Error', message: 'Network problem. Check your connection and retry.' };
    default:
      return { title: 'Authentication Error', message: 'Something went wrong. Please try again later.' };
  }
};
