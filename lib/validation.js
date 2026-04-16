const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_PHONE_REGEX = /^(?:\+?91|0)?([6-9]\d{9})$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

function cleanString(value) {
  return String(value ?? '').trim();
}

function normalizePhone(value) {
  return String(value ?? '').replace(/\D/g, '');
}

function validateName(value, label = 'Name') {
  const input = cleanString(value);

  if (!input) return `${label} is required.`;
  if (input.length < 2) return `${label} must be at least 2 characters.`;
  if (input.length > 80) return `${label} must be 80 characters or fewer.`;

  return '';
}

function validateEmail(value) {
  const input = cleanString(value).toLowerCase();

  if (!input) return 'Email is required.';
  if (!EMAIL_REGEX.test(input)) return 'Enter a valid email address.';

  return '';
}

function validatePhone(value, { required = false } = {}) {
  const input = cleanString(value);

  if (!input) return required ? 'Phone number is required.' : '';
  if (!INDIAN_PHONE_REGEX.test(input)) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }

  return '';
}

function formatIndianPhone(value) {
  const match = cleanString(value).match(INDIAN_PHONE_REGEX);
  return match ? match[1] : normalizePhone(value);
}

function validatePassword(value, { required = true } = {}) {
  const input = String(value ?? '');

  if (!input) return required ? 'Password is required.' : '';
  if (!STRONG_PASSWORD_REGEX.test(input)) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.';
  }

  return '';
}

function validateConfirmPassword(password, confirmPassword) {
  if (!String(confirmPassword ?? '')) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
}

function validateRequired(value, label) {
  return cleanString(value) ? '' : `${label} is required.`;
}

function validateMessage(value, label = 'Message') {
  const input = cleanString(value);

  if (!input) return `${label} is required.`;
  if (input.length < 10) return `${label} must be at least 10 characters.`;
  if (input.length > 1000) return `${label} must be 1000 characters or fewer.`;

  return '';
}

function validatePlan(value) {
  return cleanString(value) ? '' : 'Please select a membership plan.';
}

function getFirstError(errors) {
  return Object.values(errors).find(Boolean) || '';
}

export {
  cleanString,
  formatIndianPhone,
  getFirstError,
  normalizePhone,
  validateConfirmPassword,
  validateEmail,
  validateMessage,
  validateName,
  validatePassword,
  validatePhone,
  validatePlan,
  validateRequired,
};
