import type { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class InMemoryRateLimiter {
  private store: RateLimitStore = {};
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(windowMs: number, maxRequests: number) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    
    // Clean up expired entries every minute
    setInterval(() => this.cleanup(), 60000);
  }

  private cleanup() {
    const now = Date.now();
    for (const key in this.store) {
      if (this.store[key].resetTime <= now) {
        delete this.store[key];
      }
    }
  }

  isAllowed(identifier: string): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const entry = this.store[identifier];

    if (!entry || entry.resetTime <= now) {
      // New window or expired entry
      this.store[identifier] = {
        count: 1,
        resetTime: now + this.windowMs
      };
      return {
        allowed: true,
        remaining: this.maxRequests - 1,
        resetTime: this.store[identifier].resetTime
      };
    }

    if (entry.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: entry.resetTime
      };
    }

    entry.count++;
    return {
      allowed: true,
      remaining: this.maxRequests - entry.count,
      resetTime: entry.resetTime
    };
  }
}

// Create rate limiters for different endpoints
const telemetryLimiter = new InMemoryRateLimiter(
  60 * 1000, // 1 minute window
  30 // 30 requests per minute per user
);

const masteryLimiter = new InMemoryRateLimiter(
  60 * 1000, // 1 minute window  
  60 // 60 requests per minute per user
);

export function rateLimitTelemetry() {
  return (req: any, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      const identifier = `telemetry:${userId}`;
      const result = telemetryLimiter.isAllowed(identifier);

      // Add rate limit headers
      res.set({
        'X-RateLimit-Limit': '30',
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': Math.ceil(result.resetTime / 1000).toString()
      });

      if (!result.allowed) {
        const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);
        res.set('Retry-After', retryAfter.toString());
        
        console.warn(`Rate limit exceeded for telemetry endpoint by user ${userId}`);
        return res.status(429).json({
          message: 'Too many telemetry requests',
          retryAfter: retryAfter,
          limit: 30,
          windowMs: 60000
        });
      }

      next();
    } catch (error) {
      console.error('Rate limiting error:', error);
      // On rate limiter error, allow the request to continue
      next();
    }
  };
}

export function rateLimitMastery() {
  return (req: any, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      const identifier = `mastery:${userId}`;
      const result = masteryLimiter.isAllowed(identifier);

      // Add rate limit headers
      res.set({
        'X-RateLimit-Limit': '60',
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': Math.ceil(result.resetTime / 1000).toString()
      });

      if (!result.allowed) {
        const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);
        res.set('Retry-After', retryAfter.toString());
        
        console.warn(`Rate limit exceeded for mastery endpoint by user ${userId}`);
        return res.status(429).json({
          message: 'Too many mastery requests',
          retryAfter: retryAfter,
          limit: 60,
          windowMs: 60000
        });
      }

      next();
    } catch (error) {
      console.error('Rate limiting error:', error);
      // On rate limiter error, allow the request to continue
      next();
    }
  };
}