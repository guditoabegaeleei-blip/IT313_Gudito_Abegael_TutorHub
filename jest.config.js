
module.exports = {
  preset: 'jest-expo',

  setupFilesAfterEnv: [],

  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },

  testPathIgnorePatterns: [
    '/node_modules/',
    '/android/',
    '/ios/',
    '<rootDir>/src_backup_before_theme/',
  ],

  clearMocks: true,
};
