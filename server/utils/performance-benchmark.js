/**
 * Performance Benchmarking Tools for AI Services
 * 
 * Comprehensive performance testing and benchmarking tools for DeepSeek and OpenAI APIs
 * including load testing, response time analysis, and optimization recommendations.
 */

const EventEmitter = require('events');
const { generatePerformanceBenchmark, simulateLatency } = require('./ai-testing');
const { getLogger } = require('./ai-logger');
const crypto = require('crypto');

// Benchmark test types
const BENCHMARK_TYPES = {
  STANDARD: 'standard',
  STRESS: 'stress',
  BURST: 'burst',
  ENDURANCE: 'endurance',
  CONCURRENT: 'concurrent'
};

// Performance metrics
const METRICS = {
  LATENCY: 'latency',
  THROUGHPUT: 'throughput',
  ERROR_RATE: 'error_rate',
  TOKEN_RATE: 'token_rate',
  COST_EFFICIENCY: 'cost_efficiency'
};

class PerformanceBenchmark extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.config = {
      environment: options.environment || process.env.NODE_ENV || 'development',
      enableRealTesting: options.enableRealTesting || false,
      maxConcurrentRequests: options.maxConcurrentRequests || 10,
      defaultTimeout: options.defaultTimeout || 30000,
      retryAttempts: options.retryAttempts || 3,
      sampleSize: options.sampleSize || 100,
      ...options
    };

    this.results = new Map();
    this.activeTests = new Map();
    this.logger = getLogger();
  }

  /**
   * Run comprehensive benchmark suite
   */
  async runBenchmarkSuite(models = ['deepseek', 'openai'], options = {}) {
    const suiteId = crypto.randomUUID();
    const startTime = Date.now();
    
    console.log(`🚀 Starting benchmark suite ${suiteId} for models: ${models.join(', ')}`);
    
    const suite = {
      id: suiteId,
      startTime: new Date().toISOString(),
      models,
      options,
      results: {},
      summary: null
    };

    try {
      // Run benchmarks for each model
      for (const model of models) {
        console.log(`📊 Benchmarking ${model}...`);
        
        const modelResults = await this.runModelBenchmarks(model, options);
        suite.results[model] = modelResults;
        
        this.emit('model_benchmark_completed', {
          model,
          results: modelResults,
          suiteId
        });
      }

      // Generate comparative analysis
      suite.summary = this.generateComparativeAnalysis(suite.results);
      suite.endTime = new Date().toISOString();
      suite.duration = Date.now() - startTime;

      // Store results
      this.results.set(suiteId, suite);

      console.log(`✅ Benchmark suite ${suiteId} completed in ${suite.duration}ms`);
      
      this.emit('benchmark_suite_completed', suite);
      
      return suite;

    } catch (error) {
      console.error(`❌ Benchmark suite ${suiteId} failed:`, error);
      suite.error = error.message;
      suite.endTime = new Date().toISOString();
      
      this.emit('benchmark_suite_failed', { suiteId, error });
      throw error;
    }
  }

  /**
   * Run all benchmark types for a single model
   */
  async runModelBenchmarks(model, options = {}) {
    const results = {};
    
    const benchmarkTypes = options.types || [
      BENCHMARK_TYPES.STANDARD,
      BENCHMARK_TYPES.STRESS,
      BENCHMARK_TYPES.BURST,
      BENCHMARK_TYPES.CONCURRENT
    ];

    for (const type of benchmarkTypes) {
      try {
        console.log(`  Running ${type} benchmark for ${model}...`);
        results[type] = await this.runSingleBenchmark(model, type, options);
      } catch (error) {
        console.error(`  Failed ${type} benchmark for ${model}:`, error);
        results[type] = { error: error.message };
      }
    }

    return results;
  }

  /**
   * Run a single benchmark test
   */
  async runSingleBenchmark(model, type, options = {}) {
    const benchmarkId = crypto.randomUUID();
    const startTime = Date.now();

    const benchmark = {
      id: benchmarkId,
      model,
      type,
      startTime: new Date().toISOString(),
      options
    };

    this.activeTests.set(benchmarkId, benchmark);

    try {
      let result;
      
      if (this.config.enableRealTesting) {
        result = await this.runRealBenchmark(model, type, options);
      } else {
        result = this.runSimulatedBenchmark(model, type, options);
      }

      benchmark.result = result;
      benchmark.endTime = new Date().toISOString();
      benchmark.duration = Date.now() - startTime;
      benchmark.success = true;

      this.activeTests.delete(benchmarkId);
      
      this.logBenchmarkResult(benchmark);
      
      return result;

    } catch (error) {
      benchmark.error = error.message;
      benchmark.endTime = new Date().toISOString();
      benchmark.success = false;
      
      this.activeTests.delete(benchmarkId);
      
      this.logger.logError(error, {
        operation: 'performance_benchmark',
        model,
        type,
        benchmarkId
      });
      
      throw error;
    }
  }

  /**
   * Run real API benchmark (for production testing)
   */
  async runRealBenchmark(model, type, options) {
    // This would implement actual API calls
    // For safety, we'll use simulated benchmarks in this implementation
    console.warn('Real API benchmarking not implemented - using simulation');
    return this.runSimulatedBenchmark(model, type, options);
  }

  /**
   * Run simulated benchmark for development/testing
   */
  runSimulatedBenchmark(model, type, options) {
    const config = this.getBenchmarkConfig(type, options);
    return generatePerformanceBenchmark(model, type);
  }

  /**
   * Get benchmark configuration based on type
   */
  getBenchmarkConfig(type, options) {
    const configs = {
      [BENCHMARK_TYPES.STANDARD]: {
        iterations: options.iterations || 100,
        concurrency: 1,
        messageLength: 200,
        timeoutMs: 5000
      },
      [BENCHMARK_TYPES.STRESS]: {
        iterations: options.iterations || 1000,
        concurrency: 5,
        messageLength: 500,
        timeoutMs: 10000
      },
      [BENCHMARK_TYPES.BURST]: {
        iterations: options.iterations || 50,
        concurrency: 10,
        messageLength: 100,
        timeoutMs: 3000
      },
      [BENCHMARK_TYPES.CONCURRENT]: {
        iterations: options.iterations || 200,
        concurrency: options.concurrency || this.config.maxConcurrentRequests,
        messageLength: 300,
        timeoutMs: 8000
      },
      [BENCHMARK_TYPES.ENDURANCE]: {
        iterations: options.iterations || 2000,
        concurrency: 2,
        messageLength: 250,
        timeoutMs: 15000,
        duration: options.duration || 600000 // 10 minutes
      }
    };

    return configs[type] || configs[BENCHMARK_TYPES.STANDARD];
  }

  /**
   * Log benchmark results
   */
  logBenchmarkResult(benchmark) {
    this.logger.logPerformance({
      service: benchmark.model,
      operation: `benchmark_${benchmark.type}`,
      durationMs: benchmark.duration,
      success: benchmark.success,
      metadata: {
        benchmarkId: benchmark.id,
        iterations: benchmark.result?.summary?.totalRequests,
        averageLatency: benchmark.result?.summary?.averageLatency,
        successRate: benchmark.result?.summary?.successRate,
        throughput: benchmark.result?.summary?.throughput
      }
    });
  }

  /**
   * Generate comparative analysis between models
   */
  generateComparativeAnalysis(results) {
    const models = Object.keys(results);
    const analysis = {
      timestamp: new Date().toISOString(),
      models,
      comparisons: {},
      recommendations: []
    };

    // Compare standard benchmarks
    if (models.length >= 2) {
      const standardResults = {};
      models.forEach(model => {
        if (results[model]?.standard?.summary) {
          standardResults[model] = results[model].standard.summary;
        }
      });

      analysis.comparisons.standard = this.compareStandardBenchmarks(standardResults);
    }

    // Generate performance recommendations
    analysis.recommendations = this.generatePerformanceRecommendations(results);

    return analysis;
  }

  /**
   * Compare standard benchmark results
   */
  compareStandardBenchmarks(results) {
    const models = Object.keys(results);
    const comparison = {
      latency: {},
      throughput: {},
      reliability: {},
      cost_efficiency: {},
      winner: {}
    };

    // Compare latency
    const latencies = models.map(model => ({
      model,
      avgLatency: results[model].averageLatency || 0
    })).sort((a, b) => a.avgLatency - b.avgLatency);

    comparison.latency.ranking = latencies;
    comparison.latency.fastest = latencies[0];
    comparison.latency.slowest = latencies[latencies.length - 1];

    // Compare success rates
    const reliability = models.map(model => ({
      model,
      successRate: results[model].successRate || 0
    })).sort((a, b) => b.successRate - a.successRate);

    comparison.reliability.ranking = reliability;
    comparison.reliability.most_reliable = reliability[0];
    comparison.reliability.least_reliable = reliability[reliability.length - 1];

    // Determine overall winner
    comparison.winner = this.determineOverallWinner(results);

    return comparison;
  }

  /**
   * Determine overall performance winner
   */
  determineOverallWinner(results) {
    const models = Object.keys(results);
    const scores = {};

    models.forEach(model => {
      const result = results[model];
      let score = 0;

      // Latency score (lower is better)
      const latencyScore = Math.max(0, 100 - (result.averageLatency || 0) / 50);
      score += latencyScore * 0.4;

      // Reliability score
      const reliabilityScore = (result.successRate || 0);
      score += reliabilityScore * 0.4;

      // Throughput score
      const throughputScore = Math.min(100, (result.totalRequests || 0) / 10);
      score += throughputScore * 0.2;

      scores[model] = Math.round(score);
    });

    const winner = Object.entries(scores).reduce((best, [model, score]) => {
      return score > best.score ? { model, score } : best;
    }, { model: null, score: -1 });

    return {
      winner: winner.model,
      scores,
      methodology: 'Weighted score: 40% latency, 40% reliability, 20% throughput'
    };
  }

  /**
   * Generate performance optimization recommendations
   */
  generatePerformanceRecommendations(results) {
    const recommendations = [];

    Object.entries(results).forEach(([model, modelResults]) => {
      // Check for high latency
      const standardResult = modelResults.standard?.summary;
      if (standardResult?.averageLatency > 3000) {
        recommendations.push({
          model,
          type: 'latency_optimization',
          priority: 'high',
          issue: `High average latency: ${standardResult.averageLatency}ms`,
          recommendation: 'Consider request batching or caching strategies',
          expected_improvement: '30-50% latency reduction'
        });
      }

      // Check for low success rate
      if (standardResult?.successRate < 95) {
        recommendations.push({
          model,
          type: 'reliability_improvement',
          priority: 'high',
          issue: `Low success rate: ${standardResult.successRate}%`,
          recommendation: 'Implement retry logic and better error handling',
          expected_improvement: 'Improved reliability and user experience'
        });
      }

      // Check stress test performance
      const stressResult = modelResults.stress?.summary;
      if (stressResult && stressResult.successRate < 90) {
        recommendations.push({
          model,
          type: 'scaling_optimization',
          priority: 'medium',
          issue: `Poor performance under stress: ${stressResult.successRate}% success rate`,
          recommendation: 'Implement circuit breakers and rate limiting',
          expected_improvement: 'Better performance under high load'
        });
      }
    });

    // Model selection recommendations
    const comparison = this.generateComparativeAnalysis(results);
    if (comparison.comparisons.standard?.winner) {
      recommendations.push({
        type: 'model_selection',
        priority: 'medium',
        recommendation: `Consider using ${comparison.comparisons.standard.winner.winner} for best overall performance`,
        details: comparison.comparisons.standard.winner.scores
      });
    }

    return recommendations.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 };
      return priority[b.priority] - priority[a.priority];
    });
  }

  /**
   * Run continuous performance monitoring
   */
  startContinuousMonitoring(options = {}) {
    const interval = options.interval || 300000; // 5 minutes
    const models = options.models || ['deepseek', 'openai'];
    
    console.log(`🔄 Starting continuous performance monitoring (${interval}ms interval)`);
    
    const monitoringId = setInterval(async () => {
      try {
        await this.runQuickPerformanceCheck(models);
      } catch (error) {
        console.error('Continuous monitoring failed:', error);
      }
    }, interval);

    return monitoringId;
  }

  /**
   * Quick performance check for monitoring
   */
  async runQuickPerformanceCheck(models) {
    const results = {};
    
    for (const model of models) {
      try {
        const start = Date.now();
        const result = this.runSimulatedBenchmark(model, BENCHMARK_TYPES.STANDARD, { iterations: 10 });
        const duration = Date.now() - start;
        
        results[model] = {
          avgLatency: result.summary.averageLatency,
          successRate: result.summary.successRate,
          checkDuration: duration
        };
        
        // Log performance metrics
        this.logger.logPerformance({
          service: model,
          operation: 'continuous_monitoring',
          durationMs: result.summary.averageLatency,
          success: result.summary.successRate > 95,
          metadata: {
            successRate: result.summary.successRate,
            checkDuration: duration
          }
        });
        
      } catch (error) {
        results[model] = { error: error.message };
      }
    }
    
    this.emit('performance_check_completed', {
      timestamp: new Date().toISOString(),
      results
    });
    
    return results;
  }

  /**
   * Generate performance report
   */
  generatePerformanceReport(timeRange = '24h') {
    const hours = parseInt(timeRange) || 24;
    const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);
    
    const recentResults = Array.from(this.results.values()).filter(
      result => new Date(result.startTime).getTime() >= cutoffTime
    );

    const report = {
      timeRange: `${hours}h`,
      generatedAt: new Date().toISOString(),
      summary: {
        totalBenchmarks: recentResults.length,
        modelsTestedCount: new Set(recentResults.map(r => r.models).flat()).size,
        avgBenchmarkDuration: 0
      },
      modelPerformance: {},
      trends: {},
      recommendations: []
    };

    // Calculate summary metrics
    if (recentResults.length > 0) {
      report.summary.avgBenchmarkDuration = Math.round(
        recentResults.reduce((sum, r) => sum + (r.duration || 0), 0) / recentResults.length
      );
    }

    // Aggregate performance by model
    const modelStats = {};
    recentResults.forEach(result => {
      Object.entries(result.results || {}).forEach(([model, modelResults]) => {
        if (!modelStats[model]) {
          modelStats[model] = {
            benchmarkCount: 0,
            totalLatency: 0,
            totalSuccessRate: 0,
            errorCount: 0
          };
        }
        
        const stats = modelStats[model];
        stats.benchmarkCount++;
        
        if (modelResults.standard?.summary) {
          stats.totalLatency += modelResults.standard.summary.averageLatency || 0;
          stats.totalSuccessRate += modelResults.standard.summary.successRate || 0;
        }
        
        if (modelResults.error) {
          stats.errorCount++;
        }
      });
    });

    // Calculate averages
    Object.entries(modelStats).forEach(([model, stats]) => {
      report.modelPerformance[model] = {
        avgLatency: stats.benchmarkCount > 0 ? Math.round(stats.totalLatency / stats.benchmarkCount) : 0,
        avgSuccessRate: stats.benchmarkCount > 0 ? Math.round(stats.totalSuccessRate / stats.benchmarkCount) : 0,
        errorRate: stats.benchmarkCount > 0 ? Math.round((stats.errorCount / stats.benchmarkCount) * 100) : 0,
        benchmarkCount: stats.benchmarkCount
      };
    });

    return report;
  }

  /**
   * Export benchmark results
   */
  exportResults(format = 'json', options = {}) {
    const data = {
      exportTimestamp: new Date().toISOString(),
      environment: this.config.environment,
      results: Object.fromEntries(this.results),
      summary: this.generatePerformanceReport(options.timeRange)
    };

    if (format === 'csv') {
      return this.convertResultsToCSV(data);
    }

    return data;
  }

  /**
   * Convert results to CSV format
   */
  convertResultsToCSV(data) {
    let csv = 'Timestamp,Model,Benchmark Type,Avg Latency,Success Rate,Total Requests\n';
    
    Object.values(data.results).forEach(suite => {
      Object.entries(suite.results || {}).forEach(([model, modelResults]) => {
        Object.entries(modelResults).forEach(([type, result]) => {
          if (result.summary) {
            csv += `${suite.startTime},${model},${type},${result.summary.averageLatency},${result.summary.successRate},${result.summary.totalRequests}\n`;
          }
        });
      });
    });

    return {
      filename: `benchmark_results_${new Date().toISOString().split('T')[0]}.csv`,
      content: csv,
      mimeType: 'text/csv'
    };
  }

  /**
   * Clean old benchmark results
   */
  cleanOldResults(retentionDays = 7) {
    const cutoffTime = Date.now() - (retentionDays * 24 * 60 * 60 * 1000);
    let cleanedCount = 0;

    for (const [id, result] of this.results.entries()) {
      if (new Date(result.startTime).getTime() < cutoffTime) {
        this.results.delete(id);
        cleanedCount++;
      }
    }

    console.log(`🧹 Cleaned ${cleanedCount} old benchmark results`);
    return cleanedCount;
  }
}

// Singleton instance
let benchmarkInstance = null;

/**
 * Get benchmark singleton
 */
function getBenchmark(options = {}) {
  if (!benchmarkInstance) {
    benchmarkInstance = new PerformanceBenchmark(options);
  }
  return benchmarkInstance;
}

/**
 * Quick benchmark utility function
 */
async function quickBenchmark(model, type = BENCHMARK_TYPES.STANDARD, options = {}) {
  const benchmark = getBenchmark();
  return await benchmark.runSingleBenchmark(model, type, options);
}

/**
 * Compare models utility function
 */
async function compareModels(models = ['deepseek', 'openai'], options = {}) {
  const benchmark = getBenchmark();
  return await benchmark.runBenchmarkSuite(models, options);
}

module.exports = {
  PerformanceBenchmark,
  getBenchmark,
  quickBenchmark,
  compareModels,
  BENCHMARK_TYPES,
  METRICS
};