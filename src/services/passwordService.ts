/**
 * Password Service
 * 
 * TASK-002: Password Validation and Security Utilities
 * 
 * Provides password strength validation, temporary password generation,
 * and password strength feedback for UI display.
 */

// ============================================================================
// TYPES
// ============================================================================

/**
 * Password strength validation result
 */
export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4 | 5;
  feedback: string[];
  isStrong: boolean;
}

// ============================================================================
// PASSWORD STRENGTH VALIDATION
// ============================================================================

/**
 * Validate password strength and provide feedback
 * 
 * Scoring:
 * - 0 points: Length < 8 OR has common patterns
 * - +1 point: Length >= 8
 * - +1 point: Contains uppercase letter
 * - +1 point: Contains number
 * - +1 point: Contains special character
 * - +1 point: No common patterns
 * 
 * Strong password: score >= 4
 * 
 * @param password - Password to validate
 * @returns PasswordStrengthResult with score and feedback
 */
export function validatePasswordStrength(
  password: string
): PasswordStrengthResult {
  const feedback: string[] = [];
  let score = 0;

  // Check length >= 8
  if (password.length >= 8) {
    score++;
  } else {
    feedback.push('At least 8 characters');
  }

  // Check uppercase letter
  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    feedback.push('At least one uppercase letter');
  }

  // Check number
  if (/\d/.test(password)) {
    score++;
  } else {
    feedback.push('At least one number');
  }

  // Check special character
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score++;
  } else {
    feedback.push('At least one special character (!@#$%^&*)');
  }

  // Check for common patterns
  if (!hasCommonPatterns(password)) {
    score++;
  } else {
    feedback.push('Avoid common patterns like 123, aaa, password');
  }

  return {
    score: Math.min(score, 5) as 0 | 1 | 2 | 3 | 4 | 5,
    feedback,
    isStrong: score >= 4,
  };
}

/**
 * Check if password meets minimum requirements
 * 
 * Requirements:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one number
 * - At least one special character
 * - No common patterns
 * 
 * @param password - Password to check
 * @returns true if password meets all requirements
 */
export function meetsRequirements(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) &&
    !hasCommonPatterns(password)
  );
}

/**
 * Check if password contains common patterns
 * 
 * Common patterns to avoid:
 * - Sequential numbers (123, 456, etc.)
 * - Repeated characters (aaa, bbb, 000, etc.)
 * - Dictionary words (password, admin, etc.)
 * 
 * @param password - Password to check
 * @returns true if password contains common patterns
 */
export function hasCommonPatterns(password: string): boolean {
  const lowerPassword = password.toLowerCase();

  // Sequential numbers
  const sequentialNumbers = ['012', '123', '234', '345', '456', '567', '678', '789'];
  if (sequentialNumbers.some(seq => lowerPassword.includes(seq))) {
    return true;
  }

  // Repeated characters (3+ in a row)
  if (/(.)\1{2,}/.test(password)) {
    return true;
  }

  // Common dictionary words
  const commonWords = [
    'password',
    'admin',
    'letmein',
    'welcome',
    'monkey',
    'dragon',
    'master',
    'sunshine',
    'princess',
    '123456',
    'qwerty',
  ];
  if (commonWords.some(word => lowerPassword.includes(word))) {
    return true;
  }

  // Keyboard patterns (adjacent keys)
  const keyboardPatterns = [
    'qwerty',
    'asdfgh',
    'zxcvbn',
    'qazwsx',
    'qweasd',
  ];
  if (keyboardPatterns.some(pattern => lowerPassword.includes(pattern))) {
    return true;
  }

  return false;
}

// ============================================================================
// TEMPORARY PASSWORD GENERATION
// ============================================================================

/**
 * Generate a temporary password meeting all requirements
 * 
 * Generated password includes:
 * - Uppercase and lowercase letters
 * - Numbers
 * - Special characters
 * - Meets minimum length
 * - No ambiguous characters (0/O, l/1, etc.)
 * 
 * @param length - Password length (default: 12)
 * @returns Temporary password
 */
export function generateTemporaryPassword(length: number = 12): string {
  if (length < 10) {
    length = 10;
  }

  // Character sets (excluding ambiguous characters)
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // No I, O
  const lowercase = 'abcdefghjkmnpqrstuvwxyz'; // No i, l, o
  const numbers = '23456789'; // No 0, 1
  const special = '!@#$%^&*()_+-=';

  let password = '';

  // Ensure at least one from each category
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];

  // Fill remaining length with random characters
  const allChars = uppercase + lowercase + numbers + special;
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}

/**
 * Get human-readable password strength label
 * 
 * @param score - Strength score (0-5)
 * @returns Label for strength (Weak, Fair, Good, Strong, Very Strong)
 */
export function getStrengthLabel(score: number): string {
  switch (score) {
    case 0:
      return 'Very Weak';
    case 1:
      return 'Weak';
    case 2:
      return 'Fair';
    case 3:
      return 'Good';
    case 4:
      return 'Strong';
    case 5:
      return 'Very Strong';
    default:
      return 'Unknown';
  }
}

/**
 * Get color for password strength visualization
 * 
 * @param score - Strength score (0-5)
 * @returns Color code (hex or color name)
 */
export function getStrengthColor(score: number): string {
  switch (score) {
    case 0:
    case 1:
      return '#d32f2f'; // Red
    case 2:
      return '#f57c00'; // Orange
    case 3:
      return '#fbc02d'; // Yellow
    case 4:
      return '#7cb342'; // Light Green
    case 5:
      return '#388e3c'; // Green
    default:
      return '#9e9e9e'; // Gray
  }
}

// ============================================================================
// EXPORT PASSWORD SERVICE
// ============================================================================

export default {
  validatePasswordStrength,
  meetsRequirements,
  hasCommonPatterns,
  generateTemporaryPassword,
  getStrengthLabel,
  getStrengthColor,
};
