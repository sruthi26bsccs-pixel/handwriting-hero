/**
 * Form validation helpers for Login and Register.
 * Pure functions so they can be unit-tested independently.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function validateChildName(name) {
  const cleaned = typeof name === 'string' ? name.trim() : '';
  if (!cleaned) {
    return "Please enter the child's name.";
  }
  if (cleaned.length < 2) {
    return "The child's name should be at least 2 characters.";
  }
  return '';
}

export function validateEmail(email) {
  const cleaned = normalizeEmail(email);
  if (!cleaned) {
    return 'Please enter an email address.';
  }
  if (!EMAIL_PATTERN.test(cleaned)) {
    return 'Please enter a valid email address (for example, parent@example.com).';
  }
  return '';
}

export function validatePassword(password) {
  const value = typeof password === 'string' ? password : '';
  if (!value) {
    return 'Please enter a password.';
  }
  if (value.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  const confirm = typeof confirmPassword === 'string' ? confirmPassword : '';
  if (!confirm) {
    return 'Please confirm your password.';
  }
  if (password !== confirm) {
    return 'Passwords do not match. Please try again.';
  }
  return '';
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);

  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegisterForm({ childName, email, password, confirmPassword }) {
  const errors = {};
  const childNameError = validateChildName(childName);
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  const confirmPasswordError = validateConfirmPassword(password, confirmPassword);

  if (childNameError) errors.childName = childNameError;
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
