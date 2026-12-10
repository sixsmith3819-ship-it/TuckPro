/**
 * Validation patterns, regex, and error messages
 */

export const VALIDATION = {
  // Regex patterns
  USERNAME_PATTERN: /^[a-zA-Z0-9_-]{3,20}$/,
  PHONE_PATTERN: /^[\d+\-() ]{10,15}$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  SKU_PATTERN: /^[A-Z0-9-]{3,20}$/,
  
  // Min/max lengths
  USERNAME_MIN: 3,
  USERNAME_MAX: 20,
  NAME_MIN: 2,
  NAME_MAX: 100,
  PASSWORD_MIN: 6,
  PASSWORD_MAX: 128,
  
  // Error messages
  ERRORS: {
    REQUIRED: 'This field is required',
    USERNAME_INVALID: 'Username must be 3-20 characters (letters, numbers, dash, underscore)',
    PASSWORD_WEAK: 'Password must be at least 6 characters',
    PASSWORD_MISMATCH: 'Passwords do not match',
    EMAIL_INVALID: 'Please enter a valid email address',
    PHONE_INVALID: 'Please enter a valid phone number',
    SKU_INVALID: 'SKU must be 3-20 uppercase letters, numbers, or dashes',
    SKU_DUPLICATE: 'This SKU already exists',
    PRODUCT_NOT_FOUND: 'Product not found',
    USER_NOT_FOUND: 'User not found',
    INVALID_CREDENTIALS: 'Invalid username or password',
    REGISTRATION_FAILED: 'Registration failed. Please try again',
    DATABASE_ERROR: 'Database error. Please try again',
    INSUFFICIENT_STOCK: 'Insufficient stock for this product',
    INVALID_QUANTITY: 'Quantity must be greater than 0',
  },
} as const;

export const SUCCESS_MESSAGES = {
  PRODUCT_CREATED: 'Product created successfully',
  PRODUCT_UPDATED: 'Product updated successfully',
  PRODUCT_DELETED: 'Product deleted successfully',
  SALE_RECORDED: 'Sale recorded successfully',
  INVENTORY_UPDATED: 'Inventory updated successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
  LOGIN_SUCCESS: 'Login successful',
  REGISTRATION_SUCCESS: 'Registration successful',
} as const;
