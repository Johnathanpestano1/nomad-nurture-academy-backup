import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import type { User } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";

export function useAuth() {
  const [autoAuthAttempted, setAutoAuthAttempted] = useState(false);
  const [isAutoAuthenticating, setIsAutoAuthenticating] = useState(false);
  const initRef = useRef(false);
  
  // Auto-authentication for development environment (run once)
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    
    // Use Vite's built-in development flag - this is more secure than process.env checks
    // import.meta.env.DEV is only true in development, false in production builds
    const isDev = import.meta.env.DEV;
    
    if (isDev) {
      setIsAutoAuthenticating(true);
      
      console.log('🎭 Starting auto-authentication for development...');
      
      // Attempt auto-authentication before starting user query
      fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      .then(response => response.json())
      .then(result => {
        console.log('🎭 Auto-authentication result:', result);
        if (result.success) {
          console.log('✅ Auto-authentication successful');
          // Clear any cached 401 responses and refetch
          queryClient.removeQueries({ queryKey: ["/api/auth/user"] });
        } else {
          console.warn('⚠️ Auto-authentication failed:', result);
        }
      })
      .catch(error => {
        console.error('❌ Auto-authentication error:', error);
      })
      .finally(() => {
        setIsAutoAuthenticating(false);
        setAutoAuthAttempted(true);
      });
    } else {
      setAutoAuthAttempted(true);
    }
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
