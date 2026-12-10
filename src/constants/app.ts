/**
 * Application-wide constants
 */

export const APP_NAME = 'TuckPro Business Manager';
export const APP_VERSION = '1.0.0';
export const APP_SLUG = 'tuckpro';

export const SPLASH_DURATION_MS = 2500; // 2.5 seconds

export const DATABASE_NAME = 'tuckpro.db';
export const DATABASE_VERSION = 1;

export const ENVIRONMENT = process.env.NODE_ENV || 'development';
export const IS_PRODUCTION = ENVIRONMENT === 'production';
export const IS_DEVELOPMENT = ENVIRONMENT === 'development';

export const DEFAULT_CURRENCY = 'ZWL';
export const SUPPORTED_CURRENCIES = ['USD', 'ZWL'] as const;

export const PAGINATION_PAGE_SIZE = 20;
export const DEFAULT_TIMEOUT_MS = 30000;

export const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
