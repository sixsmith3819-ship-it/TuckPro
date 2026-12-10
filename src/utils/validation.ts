/**
 * Form Validation Utilities
 * 
 * TASK-002: Validation for Auth Forms
 * 
 * Provides validation functions for user input in authentication forms.
 * Used for email, phone, username, business name, and full name validation.
 */

// ============================================================================
// EMAIL VALIDATION
// ============================================================================

/**
 * Validate email format
 * 
 * Basic validation for email format.
 * Uses RFC 5322 simplified pattern.
 * 
 * @param email - Email to validate
 * @returns true if email format is valid
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false;
  }

  // Simplified RFC 5322 pattern
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

/**
 * Validate email is not empty
 * 
 * @param email - Email to check
 * @returns true if email is provided
 */
export function isEmailProvided(email?: string): boolean {
  return email !== undefined && email.trim().length > 0;
}

// ============================================================================
// PHONE NUMBER VALIDATION
// ============================================================================

/**
 * Validate phone number format
 * 
 * Accepts 7-20 digits (with optional separators).
 * Separators (+, -, (), space) are removed before validation.
 * 
 * Examples:
 * - +263712345678 ✓
 * - 263-712-345-678 ✓
 * - (0712) 345 678 ✓
 * - 123 (too short) ✗
 * 
 * @param phone - Phone number to validate
 * @returns true if phone format is valid
 */
export function validatePhoneNumber(phone: string): boolean {
  if (!phone || typeof phone !== 'string') {
    return false;
  }

  // Remove all non-digit characters
  const digitsOnly = phone.replace(/[^\d]/g, '');

  // Check length (7-20 digits)
  return digitsOnly.length >= 7 && digitsOnly.length <= 20;
}

/**
 * Format phone number for display
 * 
 * Removes all non-digit characters.
 * 
 * @param phone - Phone number to format
 * @returns Formatted phone number (digits only)
 */
export function formatPhoneNumber(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

/**
 * Validate phone is not empty
 * 
 * @param phone - Phone to check
 * @returns true if phone is provided
 */
export function isPhoneProvided(phone?: string): boolean {
  return phone !== undefined && phone.trim().length > 0;
}

// ============================================================================
// USERNAME VALIDATION
// ============================================================================

/**
 * Validate username format
 * 
 * Requirements:
 * - 3-30 characters
 * - Alphanumeric and underscore only
 * - No spaces or special characters
 * - Case-insensitive (lowercase stored)
 * 
 * Examples:
 * - john_doe ✓
 * - user123 ✓
 * - ab (too short) ✗
 * - john@doe (invalid chars) ✗
 * 
 * @param username - Username to validate
 * @returns true if username format is valid
 */
export function validateUsername(username: string): boolean {
  if (!username || typeof username !== 'string') {
    return false;
  }

  const regex = /^[a-zA-Z0-9_]{3,30}$/;
  return regex.test(username);
}

/**
 * Normalize username for storage
 * 
 * Converts to lowercase.
 * 
 * @param username - Username to normalize
 * @returns Normalized username
 */
export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

/**
 * Get username validation error message
 * 
 * @param username - Username to validate
 * @returns Error message or empty string if valid
 */
export function getUsernameError(username: string): string {
  if (!username || username.trim().length === 0) {
    return 'Username is required';
  }

  if (username.length < 3) {
    return 'Username must be at least 3 characters';
  }

  if (username.length > 30) {
    return 'Username cannot exceed 30 characters';
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return 'Username can only contain letters, numbers, and underscores';
  }

  return '';
}

// ============================================================================
// BUSINESS NAME VALIDATION
// ============================================================================

/**
 * Validate business name
 * 
 * Requirements:
 * - 1-150 characters
 * - No leading/trailing spaces
 * - Allows letters, numbers, spaces, hyphens, apostrophes
 * 
 * Examples:
 * - John's Shop ✓
 * - Shop 2000 ✓
 * - A-Frame Store ✓
 * - (empty) ✗
 * - Very long name exceeding 150 chars ✗
 * 
 * @param name - Business name to validate
 * @returns true if business name is valid
 */
export function validateBusinessName(name: string): boolean {
  if (!name || typeof name !== 'string') {
    return false;
  }

  const trimmed = name.trim();

  // Check length (1-150 characters)
  if (trimmed.length === 0 || trimmed.length > 150) {
    return false;
  }

  // Allow letters, numbers, spaces, hyphens, apostrophes
  const regex = /^[a-zA-Z0-9\s\-']+$/;
  return regex.test(trimmed);
}

/**
 * Get business name error message
 * 
 * @param name - Business name to validate
 * @returns Error message or empty string if valid
 */
export function getBusinessNameError(name: string): string {
  if (!name || name.trim().length === 0) {
    return 'Business name is required';
  }

  if (name.trim().length > 150) {
    return 'Business name cannot exceed 150 characters';
  }

  if (!/^[a-zA-Z0-9\s\-']+$/.test(name.trim())) {
    return 'Business name contains invalid characters';
  }

  return '';
}

// ============================================================================
// FULL NAME VALIDATION
// ============================================================================

/**
 * Validate full name
 * 
 * Requirements:
 * - 1-100 characters
 * - Letters, spaces, hyphens, apostrophes only
 * - No leading/trailing spaces
 * 
 * Examples:
 * - John Doe ✓
 * - Mary-Jane O'Brien ✓
 * - J. Smith ✓
 * - 123 (numbers) ✗
 * - (empty) ✗
 * 
 * @param name - Full name to validate
 * @returns true if name is valid
 */
export function validateFullName(name: string): boolean {
  if (!name || typeof name !== 'string') {
    return false;
  }

  const trimmed = name.trim();

  // Check length (1-100 characters)
  if (trimmed.length === 0 || trimmed.length > 100) {
    return false;
  }

  // Allow letters, spaces, hyphens, apostrophes, periods
  const regex = /^[a-zA-Z\s\-'.]+$/;
  return regex.test(trimmed);
}

/**
 * Get full name error message
 * 
 * @param name - Name to validate
 * @returns Error message or empty string if valid
 */
export function getFullNameError(name: string): string {
  if (!name || name.trim().length === 0) {
    return 'Full name is required';
  }

  if (name.trim().length > 100) {
    return 'Full name cannot exceed 100 characters';
  }

  if (!/^[a-zA-Z\s\-'.]+$/.test(name.trim())) {
    return 'Full name can only contain letters, spaces, hyphens, and apostrophes';
  }

  return '';
}

// ============================================================================
// PASSWORD MATCHING
// ============================================================================

/**
 * Check if two passwords match
 * 
 * @param password - First password
 * @param confirm - Confirmation password
 * @returns true if passwords match
 */
export function passwordsMatch(password: string, confirm: string): boolean {
  return password === confirm;
}

/**
 * Get password mismatch error message
 * 
 * @param password - First password
 * @param confirm - Confirmation password
 * @returns Error message or empty string if match
 */
export function getPasswordMatchError(password: string, confirm: string): string {
  if (!password || !confirm) {
    return '';
  }

  if (!passwordsMatch(password, confirm)) {
    return 'Passwords do not match';
  }

  return '';
}

// ============================================================================
// GENERAL FIELD VALIDATION
// ============================================================================

/**
 * Check if field is empty or only whitespace
 * 
 * @param value - Value to check
 * @returns true if field is empty
 */
export function isEmpty(value: string | undefined): boolean {
  return !value || value.trim().length === 0;
}

/**
 * Trim whitespace from field
 * 
 * @param value - Value to trim
 * @returns Trimmed value
 */
export function trimField(value: string): string {
  return value.trim();
}

/**
 * Validate all required fields are provided
 * 
 * @param fields - Object with field values
 * @returns Empty object if all valid, or object with field errors
 */
export function validateRequiredFields(
  fields: Record<string, string | undefined>
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const [key, value] of Object.entries(fields)) {
    if (isEmpty(value)) {
      errors[key] = `${key} is required`;
    }
  }

  return errors;
}

// ============================================================================
// EXPORT VALIDATION UTILITIES
// ============================================================================

export default {
  validateEmail,
  isEmailProvided,
  validatePhoneNumber,
  formatPhoneNumber,
  isPhoneProvided,
  validateUsername,
  normalizeUsername,
  getUsernameError,
  validateBusinessName,
  getBusinessNameError,
  validateFullName,
  getFullNameError,
  passwordsMatch,
  getPasswordMatchError,
  isEmpty,
  trimField,
  validateRequiredFields,
};
