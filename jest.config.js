/** @type {import('jest').Config} */
export default {
  // Ambiente de test
  testEnvironment: 'node',

  // Transformación de archivos
  transform: {
    '^.+\\.js$': 'babel-jest',
  },

  // Patrones de archivos de test
  testMatch: [
    '**/__tests__/**/*.js',
    '**/?(*.)+(spec|test).js'
  ],

  // Coverage
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/*.test.js',
    '!src/**/*.spec.js',
    '!**/node_modules/**',
    '!**/vendor/**'
  ],

  // Umbrales mínimos de cobertura
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },

  // Directorio de reportes de coverage
  coverageDirectory: 'coverage',

  // Tipos de reporte
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov'
  ],

  // Verbose output
  verbose: true,

  // Clear mocks entre tests
  clearMocks: true,

  // Restaurar mocks entre tests
  restoreMocks: true,

  // Timeout para tests asíncronos
  testTimeout: 5000
};