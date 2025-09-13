import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    // Configure test environment with correct BASE_URL
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    env: {
      // Fix architect's diagnosed BASE_URL issue - target Express server not Vite
      BASE_URL: 'http://localhost:5000',
      NODE_ENV: 'test',
      DATABASE_URL: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test',
      OPENAI_API_KEY: process.env.OPENAI_API_KEY || 'test-key',
      DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY || 'test-key'
    },
    // Test timeout for comprehensive validation
    testTimeout: 30000,
    // Use threads for better performance during comprehensive testing
    threads: true,
    // Sequentially run tests to avoid database race conditions
    sequence: {
      concurrent: false
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'client/src'),
      '@shared': path.resolve(__dirname, 'shared'),
      '@server': path.resolve(__dirname, 'server')
    }
  }
});