/**
 * Database Seeder for AI Testing Environment
 * 
 * Creates realistic test data for families, children, AI usage patterns,
 * and billing scenarios to support comprehensive development testing.
 */

const { db } = require('../db');
const { users, children, aiUsageTracking, subscriptions, sessions } = require('../../shared/schema');
const { generateTestFamily } = require('./ai-testing');
const { calculateMonthlyBilling } = require('./cost-calculator');
const crypto = require('crypto');

/**
 * Seed database with comprehensive test data
 */
async function seedDatabase(options = {}) {
  const {
    familyCount = 25,
    includeRealUsage = true,
    includeVariedTiers = true,
    includeBillingHistory = true,
    cleanExisting = false
  } = options;

  console.log('🌱 Starting database seeding...');

  try {
    // Clean existing test data if requested
    if (cleanExisting) {
      await cleanTestData();
    }

    // Create test families with varied characteristics
    const families = await createTestFamilies(familyCount, includeVariedTiers);
    console.log(`✅ Created ${families.length} test families`);

    // Generate realistic AI usage patterns
    if (includeRealUsage) {
      await generateAIUsageData(families);
      console.log('✅ Generated AI usage patterns');
    }

    // Create billing history
    if (includeBillingHistory) {
      await generateBillingHistory(families);
      console.log('✅ Generated billing history');
    }

    // Create active sessions for some users
    await createActiveSessions(families.slice(0, 5));
    console.log('✅ Created active sessions');

    // Generate summary statistics
    const stats = await generateSeedingStats();
    console.log('📊 Seeding completed successfully!');
    console.log(stats);

    return {
      success: true,
      stats,
      families: families.length
    };

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
}

/**
 * Clean existing test data
 */
async function cleanTestData() {
  console.log('🧹 Cleaning existing test data...');
  
  // Delete test users and related data (cascading deletes will handle relationships)
  await db.delete(users).where(like(users.email, '%@example.com'));
  
  console.log('✅ Test data cleaned');
}

/**
 * Create diverse test families
 */
async function createTestFamilies(count, includeVariedTiers) {
  const families = [];
  const tiers = includeVariedTiers 
    ? ['explorer', 'global_citizen', 'academic_excellence', 'educational_pioneer']
    : ['explorer'];
  
  const familyTypes = ['light_user', 'medium_user', 'heavy_user'];
  const locations = ['United States', 'United Kingdom', 'Australia', 'Canada', 'Germany', 'France'];

  for (let i = 0; i < count; i++) {
    const familyType = familyTypes[Math.floor(Math.random() * familyTypes.length)];
    const testFamily = generateTestFamily(familyType);
    
    // Create parent user
    const parent = await db.insert(users).values({
      id: testFamily.parent.id,
      email: testFamily.parent.email,
      name: testFamily.parent.name,
      role: 'parent',
      subscriptionStatus: 'active',
      billingInfo: {
        subscriptionTier: includeVariedTiers 
          ? tiers[Math.floor(Math.random() * tiers.length)]
          : 'explorer',
        billingCycle: Math.random() > 0.7 ? 'annual' : 'monthly',
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        location: locations[Math.floor(Math.random() * locations.length)]
      },
      createdAt: new Date(testFamily.family.created),
      updatedAt: new Date()
    }).returning();

    // Create children
    const createdChildren = [];
    for (const child of testFamily.children) {
      const createdChild = await db.insert(children).values({
        id: child.id,
        parentId: parent[0].id,
        childId: `child_${crypto.randomBytes(4).toString('hex')}`,
        name: child.name,
        age: child.age,
        gradeLevel: child.gradeLevel,
        aiPreferences: child.aiPreferences,
        learningPreferences: {
          subjects: ['mathematics', 'science', 'language', 'history'].slice(0, Math.floor(Math.random() * 3) + 1),
          difficultyLevel: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)],
          sessionLength: Math.floor(Math.random() * 30) + 15 // 15-45 minutes
        },
        interests: generateChildInterests(child.age),
        createdAt: new Date(testFamily.family.created),
        updatedAt: new Date()
      }).returning();
      
      createdChildren.push(createdChild[0]);
    }

    families.push({
      parent: parent[0],
      children: createdChildren,
      usage: testFamily.usage,
      familyType
    });
  }

  return families;
}

/**
 * Generate child interests based on age
 */
function generateChildInterests(age) {
  const allInterests = [
    'animals', 'space', 'dinosaurs', 'art', 'music', 'sports', 'coding',
    'nature', 'science experiments', 'reading', 'puzzles', 'building',
    'cooking', 'gardening', 'photography', 'languages'
  ];

  const interestCount = Math.floor(Math.random() * 5) + 2; // 2-6 interests
  const selectedInterests = [];
  
  for (let i = 0; i < interestCount; i++) {
    const interest = allInterests[Math.floor(Math.random() * allInterests.length)];
    if (!selectedInterests.includes(interest)) {
      selectedInterests.push(interest);
    }
  }

  return selectedInterests;
}

/**
 * Generate realistic AI usage data
 */
async function generateAIUsageData(families) {
  console.log('Generating AI usage data...');
  
  for (const family of families) {
    for (const usageRecord of family.usage) {
      try {
        await db.insert(aiUsageTracking).values({
          id: crypto.randomUUID(),
          userId: family.parent.id,
          childId: usageRecord.childId,
          sessionId: usageRecord.sessionId,
          model: usageRecord.model,
          tokensUsed: usageRecord.tokens,
          cost: usageRecord.cost,
          subject: usageRecord.subject,
          duration: usageRecord.duration,
          metadata: {
            conversationType: 'educational',
            responseQuality: Math.random() > 0.8 ? 'excellent' : 'good',
            userSatisfaction: Math.floor(Math.random() * 2) + 4, // 4-5 stars
            errorCount: Math.random() > 0.95 ? 1 : 0
          },
          createdAt: new Date(usageRecord.date),
          updatedAt: new Date(usageRecord.date)
        });
      } catch (error) {
        console.warn(`Warning: Could not insert usage record for ${usageRecord.sessionId}:`, error.message);
      }
    }
  }
}

/**
 * Generate billing history
 */
async function generateBillingHistory(families) {
  console.log('Generating billing history...');
  
  for (const family of families) {
    const tier = family.parent.billingInfo?.subscriptionTier || 'explorer';
    
    // Generate 6 months of billing history
    for (let month = 0; month < 6; month++) {
      const billingDate = new Date();
      billingDate.setMonth(billingDate.getMonth() - month);
      billingDate.setDate(1); // First of the month
      
      // Get usage for this month
      const monthUsage = family.usage.filter(usage => {
        const usageDate = new Date(usage.date);
        return usageDate.getMonth() === billingDate.getMonth() &&
               usageDate.getFullYear() === billingDate.getFullYear();
      });

      if (monthUsage.length > 0) {
        const billing = calculateMonthlyBilling(family.parent.id, monthUsage, tier);
        
        try {
          await db.insert(subscriptions).values({
            id: crypto.randomUUID(),
            userId: family.parent.id,
            tier: tier,
            status: 'active',
            billingPeriod: {
              start: billing.billingPeriod.start,
              end: billing.billingPeriod.end
            },
            usage: {
              requests: billing.summary.total_requests,
              tokens: monthUsage.reduce((sum, u) => sum + u.tokens, 0),
              cost: billing.summary.total_billing
            },
            amount: billing.summary.total_billing,
            createdAt: billingDate,
            updatedAt: billingDate
          });
        } catch (error) {
          console.warn(`Warning: Could not insert billing record for ${family.parent.id}:`, error.message);
        }
      }
    }
  }
}

/**
 * Create active sessions for testing
 */
async function createActiveSessions(families) {
  console.log('Creating active sessions...');
  
  for (const family of families.slice(0, 5)) {
    const sessionData = {
      sid: `sess_${crypto.randomBytes(16).toString('hex')}`,
      sess: {
        passport: {
          user: {
            claims: {
              sub: family.parent.id,
              email: family.parent.email,
              first_name: family.parent.name.split(' ')[0],
              last_name: family.parent.name.split(' ')[1]
            }
          }
        },
        activeChild: family.children[0]?.id,
        lastActivity: new Date().toISOString()
      },
      expire: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    };

    try {
      await db.insert(sessions).values(sessionData);
    } catch (error) {
      console.warn(`Warning: Could not create session for ${family.parent.id}:`, error.message);
    }
  }
}

/**
 * Generate seeding statistics
 */
async function generateSeedingStats() {
  try {
    const [usersCount] = await db.select({ count: sql`count(*)` }).from(users);
    const [childrenCount] = await db.select({ count: sql`count(*)` }).from(children);
    const [usageCount] = await db.select({ count: sql`count(*)` }).from(aiUsageTracking);
    const [subscriptionsCount] = await db.select({ count: sql`count(*)` }).from(subscriptions);

    // Calculate usage statistics
    const usageStats = await db.select({
      totalTokens: sql`sum(tokens_used)`,
      totalCost: sql`sum(cost)`,
      avgSessionDuration: sql`avg(duration)`
    }).from(aiUsageTracking);

    return {
      summary: {
        total_users: usersCount.count,
        total_children: childrenCount.count,
        total_usage_records: usageCount.count,
        total_billing_records: subscriptionsCount.count
      },
      usage_stats: {
        total_tokens: usageStats[0].totalTokens || 0,
        total_cost: parseFloat(usageStats[0].totalCost || 0),
        average_session_duration: parseFloat(usageStats[0].avgSessionDuration || 0)
      },
      tier_distribution: await getTierDistribution(),
      model_usage: await getModelUsageDistribution()
    };
  } catch (error) {
    console.warn('Could not generate complete stats:', error.message);
    return { error: 'Partial stats generation failed' };
  }
}

/**
 * Get subscription tier distribution
 */
async function getTierDistribution() {
  try {
    const distribution = await db.select({
      tier: sql`billing_info->>'subscriptionTier'`,
      count: sql`count(*)`
    })
    .from(users)
    .where(isNotNull(sql`billing_info->>'subscriptionTier'`))
    .groupBy(sql`billing_info->>'subscriptionTier'`);

    return distribution.reduce((acc, row) => {
      acc[row.tier] = parseInt(row.count);
      return acc;
    }, {});
  } catch (error) {
    return { error: 'Could not calculate tier distribution' };
  }
}

/**
 * Get model usage distribution
 */
async function getModelUsageDistribution() {
  try {
    const distribution = await db.select({
      model: aiUsageTracking.model,
      count: sql`count(*)`,
      totalTokens: sql`sum(tokens_used)`,
      totalCost: sql`sum(cost)`
    })
    .from(aiUsageTracking)
    .groupBy(aiUsageTracking.model);

    return distribution.reduce((acc, row) => {
      acc[row.model] = {
        requests: parseInt(row.count),
        tokens: parseInt(row.totalTokens || 0),
        cost: parseFloat(row.totalCost || 0)
      };
      return acc;
    }, {});
  } catch (error) {
    return { error: 'Could not calculate model distribution' };
  }
}

/**
 * Seed specific scenarios for testing
 */
async function seedTestScenarios() {
  console.log('🎭 Creating specific test scenarios...');

  const scenarios = [
    {
      name: 'High Usage Family',
      description: 'Family approaching tier limits',
      setup: async () => {
        const family = generateTestFamily('heavy_user');
        // Create family with usage near tier limit
        return await createHighUsageScenario(family);
      }
    },
    {
      name: 'Cost Optimization Candidate',
      description: 'Family that would benefit from tier upgrade',
      setup: async () => {
        return await createCostOptimizationScenario();
      }
    },
    {
      name: 'Multi-Child Family',
      description: 'Large family with diverse AI usage patterns',
      setup: async () => {
        return await createMultiChildScenario();
      }
    }
  ];

  const results = [];
  for (const scenario of scenarios) {
    try {
      const result = await scenario.setup();
      results.push({ ...scenario, success: true, data: result });
      console.log(`✅ Created scenario: ${scenario.name}`);
    } catch (error) {
      results.push({ ...scenario, success: false, error: error.message });
      console.log(`❌ Failed to create scenario: ${scenario.name}`);
    }
  }

  return results;
}

/**
 * Quick reset for development testing
 */
async function quickReset() {
  console.log('🔄 Quick reset for development...');
  
  await cleanTestData();
  await seedDatabase({
    familyCount: 5,
    includeRealUsage: true,
    includeVariedTiers: true,
    includeBillingHistory: false
  });
  
  console.log('✅ Quick reset completed');
}

// Helper imports (assuming these exist in schema)
const { sql, isNotNull, like } = require('drizzle-orm');

module.exports = {
  seedDatabase,
  seedTestScenarios,
  quickReset,
  cleanTestData,
  generateSeedingStats
};