const path = require('path');

/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.tsx?$': [
      path.resolve(__dirname, 'node_modules/babel-jest/build/index.js'),
    ],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(expo-notifications|expo-camera|expo-file-system|expo-document-picker|expo-secure-store)/)',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  setupFiles: ['<rootDir>/src/__tests__/setup.ts'],
};

// test comment
