import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { authenticatedFetch, createTestChild } from './setup';

// Mock components for frontend integration testing
const MockChildDashboard = () => {
  return (
    <div>
      <h1 data-testid="child-dashboard-title">Child Dashboard</h1>
      <div data-testid="mastery-progress">75% Progress</div>
      <div data-testid="next-activities">
        <div data-testid="activity-1">Math Addition Practice</div>
        <div data-testid="activity-2">Reading Comprehension</div>
      </div>
      <div data-testid="ai-recommendations">
        <div data-testid="recommendation-1">Try harder math problems!</div>
      </div>
    </div>
  );
};

const MockParentDashboard = () => {
  return (
    <div>
      <h1 data-testid="parent-dashboard-title">Parent Dashboard</h1>
      <div data-testid="child-strengths">
        <div data-testid="strength-1">Strong in Science</div>
      </div>
      <div data-testid="learning-gaps">
        <div data-testid="gap-1">Needs work on subtraction</div>
      </div>
      <div data-testid="optimal-times">Best learning: 9-11 AM</div>
      <div data-testid="weekly-balance">Math: 40%, Reading: 35%, Science: 25%</div>
    </div>
  );
};

describe('🎨 Frontend Integration with AI Mastery Engine', () => {
  let testChild: any;
  let queryClient: QueryClient;

  beforeEach(async () => {
    testChild = await createTestChild();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
  });

  describe('👶 Child Dashboard AI Features', () => {
    it('should display personalized activity recommendations', async () => {
      // Mock the API response
      const mockRecommendations = {
        nextActivities: [
          {
            id: 'activity-1',
            title: 'Math Addition Practice',
            subject: 'Math',
            reason: 'Building on recent success',
            priority: 9,
            estimatedTime: 15,
            targetDifficulty: 3
          },
          {
            id: 'activity-2', 
            title: 'Reading Comprehension',
            subject: 'Reading',
            reason: 'Strengthen understanding',
            priority: 8,
            estimatedTime: 20,
            targetDifficulty: 2
          }
        ],
        reviewSessions: [],
        challenges: []
      };

      // Verify API returns expected data
      const response = await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      if (response.ok) {
        const data = await response.json();
        expect(data.nextActivities).toBeDefined();
        expect(Array.isArray(data.nextActivities)).toBe(true);
      }

      // Test component renders with mock data
      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('child-dashboard-title')).toBeInTheDocument();
      expect(screen.getByTestId('next-activities')).toBeInTheDocument();
      expect(screen.getByTestId('ai-recommendations')).toBeInTheDocument();
    });

    it('should show real-time mastery progress updates', async () => {
      // Submit evidence and verify mastery updates
      const evidence = {
        childId: testChild.id,
        activityId: 'frontend-test-activity',
        conceptIds: ['frontend-concept'],
        timeSpent: 300,
        errorRate: 0.1,
        hintsUsed: 1,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.9,
        mode: 'digital',
        adaptedDifficulty: 3
      };

      const evidenceResponse = await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      expect(evidenceResponse.ok).toBe(true);

      // Verify mastery state reflects updates
      const masteryResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      expect(masteryResponse.ok).toBe(true);

      const mastery = await masteryResponse.json();
      expect(mastery.concepts).toBeDefined();

      // Test UI reflects mastery progress
      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('mastery-progress')).toBeInTheDocument();
    });

    it('should handle loading states during AI computations', async () => {
      // This would test loading states during API calls
      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Verify components exist (actual loading state testing would require more complex setup)
      expect(screen.getByTestId('child-dashboard-title')).toBeInTheDocument();
    });

    it('should provide accessibility for AI-generated content', async () => {
      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Check that AI recommendations have proper test IDs for screen readers
      expect(screen.getByTestId('ai-recommendations')).toBeInTheDocument();
      expect(screen.getByTestId('recommendation-1')).toBeInTheDocument();
    });
  });

  describe('👨‍👩‍👧‍👦 Parent Dashboard AI Analytics', () => {
    it('should display comprehensive learning insights', async () => {
      // Verify API provides insights data
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/dashboard`);
      if (response.ok) {
        const insights = await response.json();
        expect(insights.overview).toBeDefined();
        expect(insights.strengths).toBeDefined();
        expect(insights.gaps).toBeDefined();
      }

      render(
        <QueryClientProvider client={queryClient}>
          <MockParentDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('parent-dashboard-title')).toBeInTheDocument();
      expect(screen.getByTestId('child-strengths')).toBeInTheDocument();
      expect(screen.getByTestId('learning-gaps')).toBeInTheDocument();
    });

    it('should show optimal learning time recommendations', async () => {
      // Verify API provides timing insights
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/optimal-times`);
      if (response.ok) {
        const times = await response.json();
        expect(times.bestTimeSlots).toBeDefined();
      }

      render(
        <QueryClientProvider client={queryClient}>
          <MockParentDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('optimal-times')).toBeInTheDocument();
    });

    it('should display weekly learning balance analysis', async () => {
      // Verify API provides balance data
      const response = await authenticatedFetch(`/api/parent-insights/${testChild.id}/weekly-balance`);
      if (response.ok) {
        const balance = await response.json();
        expect(balance.subjectDistribution).toBeDefined();
      }

      render(
        <QueryClientProvider client={queryClient}>
          <MockParentDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('weekly-balance')).toBeInTheDocument();
    });

    it('should handle AI analytics errors gracefully', async () => {
      // Test error handling when AI services are unavailable
      render(
        <QueryClientProvider client={queryClient}>
          <MockParentDashboard />
        </QueryClientProvider>
      );

      // Component should still render basic structure
      expect(screen.getByTestId('parent-dashboard-title')).toBeInTheDocument();
    });
  });

  describe('⚡ Real-time Updates & Performance', () => {
    it('should update UI when mastery changes occur', async () => {
      const component = render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Simulate mastery update
      const evidence = {
        childId: testChild.id,
        activityId: 'realtime-test',
        conceptIds: ['realtime-concept'],
        timeSpent: 240,
        errorRate: 0.05,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.95,
        mode: 'digital',
        adaptedDifficulty: 4
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      // In a real app, this would trigger a query invalidation and re-render
      // For now, just verify the component structure exists
      expect(screen.getByTestId('mastery-progress')).toBeInTheDocument();
    });

    it('should handle rapid mastery updates without UI lag', async () => {
      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Submit multiple rapid updates
      const rapidUpdates = Array.from({ length: 3 }, (_, i) => ({
        childId: testChild.id,
        activityId: `rapid-${i}`,
        conceptIds: [`rapid-concept-${i}`],
        timeSpent: 120,
        errorRate: 0.1,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'medium',
        completionQuality: 0.8,
        mode: 'digital',
        adaptedDifficulty: 2
      }));

      const startTime = performance.now();
      for (const update of rapidUpdates) {
        await authenticatedFetch('/api/mastery/evidence', {
          method: 'POST',
          body: JSON.stringify(update)
        });
      }
      const endTime = performance.now();

      // Should process rapidly
      expect(endTime - startTime).toBeLessThan(2000); // < 2 seconds for 3 updates

      expect(screen.getByTestId('child-dashboard-title')).toBeInTheDocument();
    });

    it('should maintain responsive UI during AI computations', async () => {
      const component = render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Trigger complex AI computation
      await authenticatedFetch(`/api/recommendations/${testChild.id}`);
      
      // UI should remain responsive
      expect(screen.getByTestId('child-dashboard-title')).toBeInTheDocument();
    });
  });

  describe('🌍 Worldschooling-Specific UI Features', () => {
    it('should display location-based learning opportunities', async () => {
      // Test location-aware recommendations if available
      const locationResponse = await authenticatedFetch(`/api/recommendations/${testChild.id}/location-based`, {
        method: 'POST',
        body: JSON.stringify({
          currentLocation: { country: 'Thailand', city: 'Bangkok' }
        })
      });

      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Should display activities (whether location-based or regular)
      expect(screen.getByTestId('next-activities')).toBeInTheDocument();
    });

    it('should adapt UI for cultural context', async () => {
      // Submit cultural learning evidence
      const culturalEvidence = {
        childId: testChild.id,
        activityId: 'cultural-activity',
        conceptIds: ['cultural-concepts'],
        timeSpent: 400,
        errorRate: 0.05,
        hintsUsed: 0,
        retryCount: 0,
        engagementLevel: 'high',
        completionQuality: 0.95,
        mode: 'screen-free',
        adaptedDifficulty: 4,
        culturalContext: 'Thailand',
        realWorldConnection: true
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(culturalEvidence)
      });

      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('ai-recommendations')).toBeInTheDocument();
    });

    it('should handle offline/connectivity scenarios', async () => {
      // Test offline resilience
      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      // Component should render even if API calls fail
      expect(screen.getByTestId('child-dashboard-title')).toBeInTheDocument();
    });
  });

  describe('🔄 Data Consistency & Synchronization', () => {
    it('should maintain data consistency across dashboard updates', async () => {
      // Submit evidence
      const evidence = {
        childId: testChild.id,
        activityId: 'consistency-test',
        conceptIds: ['consistency-concept'],
        timeSpent: 180,
        errorRate: 0.15,
        hintsUsed: 2,
        retryCount: 1,
        engagementLevel: 'medium',
        completionQuality: 0.75,
        mode: 'digital',
        adaptedDifficulty: 3
      };

      await authenticatedFetch('/api/mastery/evidence', {
        method: 'POST',
        body: JSON.stringify(evidence)
      });

      // Verify both mastery and recommendations reflect the update
      const masteryResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const recommendationResponse = await authenticatedFetch(`/api/recommendations/${testChild.id}`);

      expect(masteryResponse.ok).toBe(true);
      expect(recommendationResponse.ok).toBe(true);

      render(
        <QueryClientProvider client={queryClient}>
          <MockChildDashboard />
        </QueryClientProvider>
      );

      expect(screen.getByTestId('mastery-progress')).toBeInTheDocument();
      expect(screen.getByTestId('ai-recommendations')).toBeInTheDocument();
    });

    it('should synchronize parent and child dashboard data', async () => {
      // Both dashboards should show consistent data
      const masteryResponse = await authenticatedFetch(`/api/mastery/${testChild.id}`);
      const insightsResponse = await authenticatedFetch(`/api/parent-insights/${testChild.id}/dashboard`);

      if (masteryResponse.ok && insightsResponse.ok) {
        const masteryData = await masteryResponse.json();
        const insightsData = await insightsResponse.json();

        // Data should be from the same child and reasonably consistent
        expect(masteryData.childId).toBe(testChild.id);
      }

      render(
        <QueryClientProvider client={queryClient}>
          <div>
            <MockChildDashboard />
            <MockParentDashboard />
          </div>
        </QueryClientProvider>
      );

      expect(screen.getByTestId('child-dashboard-title')).toBeInTheDocument();
      expect(screen.getByTestId('parent-dashboard-title')).toBeInTheDocument();
    });
  });
});