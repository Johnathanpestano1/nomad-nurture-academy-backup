import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import type { User } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";

// Global singleton for auto-authentication to prevent multiple simultaneous calls
let globalAutoAuthPromise: Promise<void> | null = null;
let globalAutoAuthCompleted = false;

function ensureSingleAutoAuth(): Promise<void> {
  if (globalAutoAuthCompleted) {
    return Promise.resolve();
  }
  
  if (globalAutoAuthPromise) {
    return globalAutoAuthPromise;
  }
  
  const isDev = import.meta.env.DEV;
  
  if (!isDev) {
    globalAutoAuthCompleted = true;
    return Promise.resolve();
  }
  
  console.log('🎭 Starting auto-authentication for development (singleton)...');
  
  globalAutoAuthPromise = fetch('/api/auth/demo-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include'
  })
  .then(response => response.json())
  .then(result => {
    console.log('🎭 Auto-authentication result:', result);
    if (result.success) {
      console.log('✅ Auto-authentication successful');
      globalAutoAuthCompleted = true; // Only mark complete on success
      // Clear any cached 401 responses and refetch
      queryClient.removeQueries({ queryKey: ["/api/auth/user"] });
    } else {
      console.warn('⚠️ Auto-authentication failed:', result);
      // Don't mark as completed - allow retry
    }
  })
  .catch(error => {
    console.error('❌ Auto-authentication error:', error);
    // Don't mark as completed - allow retry on network errors
  })
  .finally(() => {
    globalAutoAuthPromise = null; // Always clear promise to allow retry
  });
  
  return globalAutoAuthPromise;
}

export function useAuth() {
  const [autoAuthAttempted, setAutoAuthAttempted] = useState(globalAutoAuthCompleted);
  const [isAutoAuthenticating, setIsAutoAuthenticating] = useState(false);
  
  // Auto-authentication for development environment (singleton)
  useEffect(() => {
    if (globalAutoAuthCompleted) {
      setAutoAuthAttempted(true);
      return;
    }
    
    setIsAutoAuthenticating(true);
    ensureSingleAutoAuth()
      .finally(() => {
        setIsAutoAuthenticating(false);
        setAutoAuthAttempted(true);
      });
  }, []);
  
  // Only start the user query after auto-authentication is complete
  const { data: user, isLoading: isUserLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    enabled: autoAuthAttempted && !isAutoAuthenticating,
    retry: (failureCount, error: any) => {
      // Don't retry 401 errors in development immediately
      if (error?.status === 401 && failureCount === 0) {
        return false;
      }
      return failureCount < 1;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
  });

  return {
    user: user || null,
    isLoading: isUserLoading || isAutoAuthenticating,
    isAuthenticated: !!user,
    autoAuthAttempted,
    isAutoAuthenticating,
  };
}
