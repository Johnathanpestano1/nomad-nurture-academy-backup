import '@testing-library/jest-dom';
import { beforeAll, afterAll, beforeEach } from 'vitest';

// Test environment configuration to fix architect's diagnosed issues
const BASE_URL = 'http://localhost:5000';
let authCookie: string | null = null;

// Readiness check helper - wait for API health before starting tests
async function waitForAPIReadiness(maxRetries = 30, interval = 1000): Promise<void> {
  console.log('🏥 Waiting for API readiness...');
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${BASE_URL}/api/monitoring/health`);
      if (response.ok) {
        const health = await response.json();
        console.log('✅ API is ready!', health.overview?.status);
        return;
      }
    } catch (error) {
      console.log(`⏳ API not ready yet (attempt ${i + 1}/${maxRetries})...`);
    }
    
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  
  throw new Error('❌ API failed to become ready within timeout period');
}

// Authentication helper using demo auth endpoint
async function establishAuthSession(): Promise<string> {
  console.log('🔐 Establishing test authentication session...');
  
  try {
    const response = await fetch(`${BASE_URL}/api/auth/demo-login`, {
      method: 'GET',
      redirect: 'manual', // Don't follow redirects automatically
    });
    
    // Extract session cookie from response headers
    const setCookieHeader = response.headers.get('set-cookie');
    if (setCookieHeader) {
      const sessionCookie = setCookieHeader.split(';')[0];
      console.log('✅ Test authentication established');
      return sessionCookie;
    }
    
    throw new Error('No session cookie returned from demo auth');
  } catch (error) {
    console.error('❌ Authentication setup failed:', error);
    throw error;
  }
}

// Global test setup
beforeAll(async () => {
  console.log('🧪 COMPREHENSIVE AI MASTERY ENGINE TEST SETUP');
  console.log('=' + '='.repeat(50));
  
  // Step 1: Wait for API readiness (architect's requirement)
  await waitForAPIReadiness();
  
  // Step 2: Establish authentication session (architect's requirement)
  authCookie = await establishAuthSession();
  
  // Step 3: Verify correct BASE_URL targeting (architect's requirement)
  console.log(`📍 Using BASE_URL: ${BASE_URL} (targeting Express server, not Vite)`);
  
  console.log('🎯 Test environment ready for comprehensive mastery engine validation');
});

// Global test cleanup
afterAll(() => {
  console.log('🧹 Test cleanup completed');
});

// Make auth cookie available to all tests
export { BASE_URL, authCookie };

// Helper function for authenticated requests
export async function authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = {
    'Content-Type': 'application/json',
    ...(authCookie && { 'Cookie': authCookie }),
    ...(options.headers || {})
  };
  
  return fetch(`${BASE_URL}${url}`, {
    ...options,
    headers
  });
}

// Helper to create test child profile
export async function createTestChild(): Promise<any> {
  const testChild = {
    id: `test-child-${Date.now()}`,
    name: 'Test Child',
    age: 6,
    parentId: 'demo-user-123',
    ageGroup: '5-7',
    gradeLevel: '1st Grade',
    learningStyle: 'visual',
    interests: ['science', 'art'],
    currentLevel: 1,
    totalStars: 0,
    streakDays: 0
  };
  
  const response = await authenticatedFetch('/api/children', {
    method: 'POST',
    body: JSON.stringify(testChild)
  });
  
  if (!response.ok) {
    throw new Error(`Failed to create test child: ${response.statusText}`);
  }
  
  return response.json();
}

// Performance expectation constants for architect's requirements
export const PERFORMANCE_EXPECTATIONS = {
  API_RESPONSE_TIME_MS: 300,
  MAX_COMPUTATION_TIME_MS: 1000,
  MIN_MASTERY_ACCURACY: 0.85,
  MIN_RECOMMENDATION_RELEVANCE: 0.8
};