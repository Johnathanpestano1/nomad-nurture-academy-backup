import NodeCache from 'node-cache';
import crypto from 'crypto';

export interface CacheEntry {
  content: string;
  provider: string;
  model: string;
  usage: any;
  timestamp: number;
  hitCount: number;
  lastAccessed: number;
}

export interface CacheStrategy {
  ttl: number; // Time to live in seconds
  checkPeriod: number; // Cache cleanup period
  maxSize: number; // Maximum cache entries
  strategy: 'lru' | 'lfu' | 'fifo'; // Eviction strategy
}

class AICacheManager {
  private responseCache: NodeCache;
  private contextCache: NodeCache;
  private assessmentCache: NodeCache;
  
  // Cache statistics
  private stats = {
    hits: 0,
    misses: 0,
    entries: 0,
    tokensSaved: 0,
    costSaved: 0
  };

  // Cache strategies for different content types
  private strategies: Record<string, CacheStrategy> = {
    chat: { ttl: 300, checkPeriod: 60, maxSize: 1000, strategy: 'lru' }, // 5 min
    voice: { ttl: 180, checkPeriod: 30, maxSize: 500, strategy: 'lru' }, // 3 min
    assess: { ttl: 3600, checkPeriod: 300, maxSize: 2000, strategy: 'lfu' }, // 1 hour
    generate: { ttl: 1800, checkPeriod: 180, maxSize: 1500, strategy: 'lru' }, // 30 min
    context: { ttl: 1800, checkPeriod: 300, maxSize: 5000, strategy: 'lru' } // 30 min
  };

  constructor() {
    this.initializeCaches();
    this.startCleanupTasks();
  }

  /**
   * Initialize cache instances
   */
  private initializeCaches(): void {
    this.responseCache = new NodeCache({
      stdTTL: this.strategies.chat.ttl,
      checkperiod: this.strategies.chat.checkPeriod,
      useClones: false,
      deleteOnExpire: true,
      maxKeys: 10000
    });

    this.contextCache = new NodeCache({
      stdTTL: this.strategies.context.ttl,
      checkperiod: this.strategies.context.checkPeriod,
      useClones: false,
      deleteOnExpire: true,
      maxKeys: 5000
    });

    this.assessmentCache = new NodeCache({
      stdTTL: this.strategies.assess.ttl,
      checkperiod: this.strategies.assess.checkPeriod,
      useClones: false,
      deleteOnExpire: true,
      maxKeys: 2000
    });

    // Setup cache event listeners
    this.setupCacheEvents();
  }

  /**
   * Setup cache event listeners for statistics
   */
  private setupCacheEvents(): void {
    [this.responseCache, this.contextCache, this.assessmentCache].forEach(cache => {
      cache.on('hit', (key, value) => {
        this.stats.hits++;
        this.updateHitCount(key, cache);
      });

      cache.on('miss', (key) => {
        this.stats.misses++;
      });

      cache.on('del', (key, value) => {
        this.stats.entries = Math.max(0, this.stats.entries - 1);
      });

      cache.on('set', (key, value) => {
        this.stats.entries++;
      });
    });
  }

  /**
   * Generate cache key for request
   */
  generateCacheKey(
    type: string, 
    message: string, 
    context: any, 
    preferences?: any
  ): string {
    const cacheData = {
      type,
      message: this.normalizeMessage(message),
      ageBand: context.ageBand,
      subject: context.subject,
      difficulty: context.difficulty,
      learningStyle: context.learningStyle,
      provider: preferences?.provider,
      temperature: preferences?.temperature
    };

    const hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(cacheData))
      .digest('hex');

    return `${type}:${hash.substring(0, 16)}`;
  }

  /**
   * Normalize message for consistent caching
   */
  private normalizeMessage(message: string): string {
    return message
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/[^\w\s]/g, '') // Remove special characters
      .substring(0, 200); // Limit length
  }

  /**
   * Get cached response
   */
  get(cacheKey: string, type: string): CacheEntry | null {
    let cache: NodeCache;
    
    switch (type) {
      case 'assess':
        cache = this.assessmentCache;
        break;
      case 'context':
        cache = this.contextCache;
        break;
      default:
        cache = this.responseCache;
    }

    const entry = cache.get<CacheEntry>(cacheKey);
    
    if (entry) {
      // Update access time and hit count
      entry.lastAccessed = Date.now();
      entry.hitCount = (entry.hitCount || 0) + 1;
      cache.set(cacheKey, entry);
      
      // Update statistics
      this.stats.tokensSaved += entry.usage?.totalTokens || 0;
      this.stats.costSaved += entry.usage?.cost || 0;
      
      return entry;
    }

    return null;
  }

  /**
   * Set cached response
   */
  set(
    cacheKey: string, 
    type: string, 
    content: string, 
    provider: string, 
    model: string, 
    usage: any
  ): void {
    const entry: CacheEntry = {
      content,
      provider,
      model,
      usage,
      timestamp: Date.now(),
      hitCount: 0,
      lastAccessed: Date.now()
    };

    let cache: NodeCache;
    let ttl: number;

    switch (type) {
      case 'assess':
        cache = this.assessmentCache;
        ttl = this.strategies.assess.ttl;
        break;
      case 'context':
        cache = this.contextCache;
        ttl = this.strategies.context.ttl;
        break;
      default:
        cache = this.responseCache;
        ttl = this.strategies[type]?.ttl || this.strategies.chat.ttl;
    }

    // Set with dynamic TTL based on content quality
    const adjustedTTL = this.calculateDynamicTTL(type, content, usage);
    cache.set(cacheKey, entry, adjustedTTL);
  }

  /**
   * Calculate dynamic TTL based on content quality
   */
  private calculateDynamicTTL(type: string, content: string, usage: any): number {
    const baseTTL = this.strategies[type]?.ttl || this.strategies.chat.ttl;
    
    // Longer TTL for high-quality content
    if (content.length > 500 && usage?.totalTokens > 100) {
      return baseTTL * 1.5;
    }
    
    // Shorter TTL for simple responses
    if (content.length < 100) {
      return baseTTL * 0.5;
    }
    
    return baseTTL;
  }

  /**
   * Update hit count for cache entry
   */
  private updateHitCount(key: string, cache: NodeCache): void {
    const entry = cache.get<CacheEntry>(key);
    if (entry) {
      entry.hitCount = (entry.hitCount || 0) + 1;
      entry.lastAccessed = Date.now();
      cache.set(key, entry);
    }
  }

  /**
   * Check if content should be cached
   */
  shouldCache(type: string, content: string, usage: any): boolean {
    // Don't cache very short responses
    if (content.length < 20) return false;
    
    // Don't cache if response indicates error
    if (content.toLowerCase().includes('error') || 
        content.toLowerCase().includes('sorry')) return false;
    
    // Don't cache personalized content with names
    if (content.match(/\b[A-Z][a-z]+\b/g)?.length > 5) return false;
    
    // Cache educational content
    if (type === 'assess' || type === 'generate') return true;
    
    // Cache substantial responses
    if (content.length > 100 && usage?.totalTokens > 50) return true;
    
    return false;
  }

  /**
   * Invalidate cache entries by pattern
   */
  invalidatePattern(pattern: string): number {
    let invalidated = 0;
    
    [this.responseCache, this.contextCache, this.assessmentCache].forEach(cache => {
      const keys = cache.keys();
      keys.forEach(key => {
        if (key.includes(pattern)) {
          cache.del(key);
          invalidated++;
        }
      });
    });
    
    return invalidated;
  }

  /**
   * Clear all caches
   */
  clearAll(): void {
    this.responseCache.flushAll();
    this.contextCache.flushAll();
    this.assessmentCache.flushAll();
    
    // Reset statistics
    this.stats = {
      hits: 0,
      misses: 0,
      entries: 0,
      tokensSaved: 0,
      costSaved: 0
    };
  }

  /**
   * Get cache statistics
   */
  getStats(): any {
    const hitRate = this.stats.hits + this.stats.misses > 0 
      ? (this.stats.hits / (this.stats.hits + this.stats.misses)) * 100 
      : 0;

    return {
      ...this.stats,
      hitRate: Math.round(hitRate * 100) / 100,
      caches: {
        response: {
          keys: this.responseCache.keys().length,
          stats: this.responseCache.getStats()
        },
        context: {
          keys: this.contextCache.keys().length,
          stats: this.contextCache.getStats()
        },
        assessment: {
          keys: this.assessmentCache.keys().length,
          stats: this.assessmentCache.getStats()
        }
      },
      memoryUsage: process.memoryUsage(),
      efficiency: {
        tokensSavedPerHour: this.calculateTokensSavedPerHour(),
        costSavedPerDay: this.calculateCostSavedPerDay()
      }
    };
  }

  /**
   * Calculate tokens saved per hour
   */
  private calculateTokensSavedPerHour(): number {
    // Simple calculation based on current hit rate
    const uptimeHours = process.uptime() / 3600;
    return uptimeHours > 0 ? Math.round(this.stats.tokensSaved / uptimeHours) : 0;
  }

  /**
   * Calculate cost saved per day
   */
  private calculateCostSavedPerDay(): number {
    const uptimeDays = process.uptime() / 86400;
    return uptimeDays > 0 ? Math.round((this.stats.costSaved / uptimeDays) * 100) / 100 : 0;
  }

  /**
   * Start cleanup tasks
   */
  private startCleanupTasks(): void {
    // Cleanup every 5 minutes
    setInterval(() => {
      this.performCleanup();
    }, 300000);

    // Stats reporting every hour
    setInterval(() => {
      console.log('[AI-CACHE] Stats:', this.getStats());
    }, 3600000);
  }

  /**
   * Perform cache cleanup
   */
  private performCleanup(): void {
    // Remove old entries based on strategy
    const now = Date.now();
    const maxAge = 7200000; // 2 hours

    [this.responseCache, this.contextCache, this.assessmentCache].forEach(cache => {
      const keys = cache.keys();
      keys.forEach(key => {
        const entry = cache.get<CacheEntry>(key);
        if (entry && (now - entry.lastAccessed) > maxAge) {
          cache.del(key);
        }
      });
    });
  }

  /**
   * Health check
   */
  healthCheck(): any {
    const stats = this.getStats();
    const memUsage = process.memoryUsage();
    
    return {
      status: memUsage.heapUsed < 500 * 1024 * 1024 ? 'healthy' : 'warning', // 500MB threshold
      stats,
      memory: {
        used: Math.round(memUsage.heapUsed / 1024 / 1024) + 'MB',
        total: Math.round(memUsage.heapTotal / 1024 / 1024) + 'MB'
      }
    };
  }
}

export const aiCacheManager = new AICacheManager();