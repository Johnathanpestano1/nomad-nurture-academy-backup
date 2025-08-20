import fs from 'fs/promises';
import path from 'path';
import { storage } from './storage';

// Assessment Engine for adaptive learning and cultural sensitivity scoring
export class AdaptiveAssessmentEngine {
  private assessmentDomains: any = null;
  private adaptiveAlgorithm: any = null;

  // Load assessment configuration from JSON
  async loadAssessmentConfig(): Promise<void> {
    try {
      const configPath = path.join(process.cwd(), 'attached_assets', 'assessment-ages-5-7_1755662328150.json');
      const content = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(content);
      
      this.assessmentDomains = config.assessment_domains;
      this.adaptiveAlgorithm = config.adaptive_algorithm;
      
      console.log('Assessment configuration loaded successfully');
    } catch (error) {
      console.error('Error loading assessment configuration:', error);
      throw error;
    }
  }

  // Start an adaptive assessment for a child
  async startAssessment(childId: string, ageBand: string = 'junior_5_7'): Promise<any> {
    if (!this.assessmentDomains) {
      await this.loadAssessmentConfig();
    }

    const relevantDomains = this.assessmentDomains.filter(
      (domain: any) => domain.age_band === ageBand
    );

    // Create assessment record
    const assessment = await storage.createAssessment({
      childId,
      domain: 'comprehensive', // Multiple domains
      ageBand: ageBand as any,
      items: relevantDomains,
      scoring: {},
      result: {},
      recommendedPath: {},
    });

    // Select initial items based on adaptive algorithm
    const initialItems = this.selectInitialItems(relevantDomains);

    return {
      assessmentId: assessment.id,
      domains: relevantDomains.map((d: any) => ({
        domain: d.domain,
        title: d.title,
        items: initialItems[d.domain] || []
      })),
      instructions: this.generateInstructions(ageBand),
      estimatedDuration: 25, // minutes
    };
  }

  // Select initial assessment items for each domain
  private selectInitialItems(domains: any[]): Record<string, any[]> {
    const initialItems: Record<string, any[]> = {};

    domains.forEach(domain => {
      // Start with difficulty level 2 items for ages 5-7
      const domainItems = domain.items.filter(
        (item: any) => item.difficulty_levels?.includes(2) || !item.difficulty_levels
      );
      
      // Select up to 3 items per domain for initial assessment
      initialItems[domain.domain] = domainItems.slice(0, 3);
    });

    return initialItems;
  }

  // Generate age-appropriate instructions
  private generateInstructions(ageBand: string): string[] {
    const instructions = [
      "Welcome to your learning adventure! 🌟",
      "I'll show you fun activities to see what you already know.",
      "There are no wrong answers - just do your best!",
      "If something seems too hard, that's okay. We're learning about you!",
      "Take your time and have fun! 🎉"
    ];

    return instructions;
  }

  // Process assessment response and adapt next items
  async processResponse(
    assessmentId: string, 
    domainId: string, 
    itemId: string, 
    response: any
  ): Promise<any> {
    // Score the current response
    const itemScore = this.scoreResponse(domainId, itemId, response);
    
    // Update assessment scoring
    const currentAssessment = await storage.getAssessments(assessmentId);
    
    // Calculate cultural sensitivity score
    const culturalSensitivityScore = this.calculateCulturalSensitivity(response);
    
    // Determine next item based on performance
    const nextItem = this.getNextAdaptiveItem(domainId, itemScore.score, response);
    
    return {
      itemScore: itemScore.score,
      culturalSensitivity: culturalSensitivityScore,
      feedback: this.generateFeedback(itemScore.score, culturalSensitivityScore),
      nextItem,
      adaptiveRecommendation: this.getAdaptiveRecommendation(itemScore.score)
    };
  }

  // Score individual assessment responses
  private scoreResponse(domainId: string, itemId: string, response: any): any {
    // Find the domain and item
    const domain = this.assessmentDomains.find((d: any) => d.domain === domainId);
    if (!domain) return { score: 0, details: 'Domain not found' };

    const item = domain.items.find((i: any) => i.id === itemId);
    if (!item) return { score: 0, details: 'Item not found' };

    let totalScore = 0;
    let maxScore = 0;
    const details: Record<string, any> = {};

    // Score based on rubric
    if (item.scoring_rubric) {
      for (const [criterion, rubricData] of Object.entries(item.scoring_rubric)) {
        const maxPoints = (rubricData as any).max_points || 1;
        maxScore += maxPoints;
        
        // Simple scoring logic - in real implementation this would be more sophisticated
        const responseValue = response[criterion] || 0;
        const points = Math.min(responseValue, maxPoints);
        
        totalScore += points;
        details[criterion] = { points, maxPoints };
      }
    } else {
      // Default scoring
      maxScore = 1;
      totalScore = response.correct ? 1 : 0;
    }

    const scorePercentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    return {
      score: scorePercentage,
      details,
      totalPoints: totalScore,
      maxPoints: maxScore
    };
  }

  // Calculate cultural sensitivity score
  calculateCulturalSensitivity(response: any): number {
    let sensitivityScore = 50; // Base score

    // Positive indicators
    if (response.cultural_awareness) sensitivityScore += 15;
    if (response.respectful_interpretation) sensitivityScore += 15;
    if (response.inclusive_language) sensitivityScore += 10;
    if (response.diverse_perspective) sensitivityScore += 10;

    // Negative indicators
    if (response.stereotypical_thinking) sensitivityScore -= 20;
    if (response.cultural_bias) sensitivityScore -= 15;
    if (response.dismissive_attitude) sensitivityScore -= 10;

    // Ensure score is between 0-100
    return Math.max(0, Math.min(100, sensitivityScore));
  }

  // Get next adaptive item based on performance
  private getNextAdaptiveItem(domainId: string, currentScore: number, response: any): any {
    const domain = this.assessmentDomains.find((d: any) => d.domain === domainId);
    if (!domain) return null;

    let targetDifficulty = 2; // Default for ages 5-7

    // Adjust difficulty based on performance
    if (currentScore >= 80) {
      targetDifficulty = 3; // Increase difficulty
    } else if (currentScore < 50) {
      targetDifficulty = 1; // Decrease difficulty
    }

    // Find items at target difficulty that haven't been used yet
    const availableItems = domain.items.filter((item: any) => {
      const itemDifficulty = item.difficulty_levels?.[0] || 2;
      return itemDifficulty === targetDifficulty && !response.completedItems?.includes(item.id);
    });

    return availableItems.length > 0 ? availableItems[0] : null;
  }

  // Generate encouraging feedback
  private generateFeedback(score: number, culturalSensitivity: number): string[] {
    const feedback = [];

    if (score >= 80) {
      feedback.push("Excellent work! You really understand this topic! 🌟");
    } else if (score >= 60) {
      feedback.push("Great job! You're learning so much! 👏");
    } else if (score >= 40) {
      feedback.push("Good effort! Keep exploring and learning! 🎯");
    } else {
      feedback.push("You're doing great by trying! Every expert was once a beginner! 💪");
    }

    if (culturalSensitivity >= 80) {
      feedback.push("I love how thoughtfully you think about different cultures! 🌍");
    } else if (culturalSensitivity >= 60) {
      feedback.push("You're showing great respect for different ways of life! 🤝");
    }

    return feedback;
  }

  // Get adaptive learning recommendation
  private getAdaptiveRecommendation(score: number): string {
    if (score >= 80) {
      return 'high_performer';
    } else if (score >= 50) {
      return 'developing_learner';
    } else {
      return 'struggling_learner';
    }
  }

  // Complete assessment and generate comprehensive results
  async completeAssessment(assessmentId: string, allResponses: any[]): Promise<any> {
    // Calculate overall scores per domain
    const domainScores: Record<string, any> = {};
    let overallCulturalSensitivity = 0;

    for (const response of allResponses) {
      const domainId = response.domainId;
      const itemScore = this.scoreResponse(domainId, response.itemId, response);
      const culturalScore = this.calculateCulturalSensitivity(response);

      if (!domainScores[domainId]) {
        domainScores[domainId] = {
          scores: [],
          culturalScores: [],
          totalItems: 0
        };
      }

      domainScores[domainId].scores.push(itemScore.score);
      domainScores[domainId].culturalScores.push(culturalScore);
      domainScores[domainId].totalItems++;
    }

    // Generate recommendations
    const recommendations = await this.generateComprehensiveRecommendations(domainScores);

    // Update assessment record
    const result = {
      domainScores,
      overallScore: this.calculateOverallScore(domainScores),
      culturalSensitivityScore: this.calculateOverallCulturalSensitivity(domainScores),
      completedAt: new Date().toISOString(),
      recommendations: recommendations.activities,
      strengths: recommendations.strengths,
      growthAreas: recommendations.growthAreas
    };

    await storage.updateAssessmentResult(assessmentId, result, recommendations);

    return {
      assessmentComplete: true,
      result,
      nextSteps: recommendations.nextSteps,
      celebrationMessage: this.generateCelebrationMessage(result.overallScore)
    };
  }

  // Calculate overall score across domains
  private calculateOverallScore(domainScores: Record<string, any>): number {
    let totalScore = 0;
    let totalItems = 0;

    for (const domain of Object.values(domainScores)) {
      const domainAvg = domain.scores.reduce((a: number, b: number) => a + b, 0) / domain.scores.length;
      totalScore += domainAvg * domain.totalItems;
      totalItems += domain.totalItems;
    }

    return totalItems > 0 ? totalScore / totalItems : 0;
  }

  // Calculate overall cultural sensitivity
  private calculateOverallCulturalSensitivity(domainScores: Record<string, any>): number {
    let totalScore = 0;
    let totalItems = 0;

    for (const domain of Object.values(domainScores)) {
      const culturalAvg = domain.culturalScores.reduce((a: number, b: number) => a + b, 0) / domain.culturalScores.length;
      totalScore += culturalAvg * domain.totalItems;
      totalItems += domain.totalItems;
    }

    return totalItems > 0 ? totalScore / totalItems : 0;
  }

  // Generate comprehensive learning recommendations
  async generateComprehensiveRecommendations(domainScores: Record<string, any>): Promise<any> {
    const strengths = [];
    const growthAreas = [];
    const activities = [];
    const nextSteps = [];

    // Load curriculum modules to match recommendations
    const curriculumModules = await storage.getCurriculumModules('junior_5_7');

    for (const [domainId, scores] of Object.entries(domainScores)) {
      const avgScore = scores.scores.reduce((a: number, b: number) => a + b, 0) / scores.scores.length;

      if (avgScore >= 75) {
        strengths.push(this.getDomainStrengthMessage(domainId));
        
        // Recommend advanced activities
        const advancedModules = curriculumModules.filter(
          (mod: any) => mod.subject.toLowerCase().includes(domainId.split('_')[0]) && mod.difficulty >= 3
        );
        activities.push(...advancedModules.slice(0, 2));
        
      } else if (avgScore < 50) {
        growthAreas.push(this.getDomainGrowthMessage(domainId));
        
        // Recommend foundational activities
        const foundationalModules = curriculumModules.filter(
          (mod: any) => mod.subject.toLowerCase().includes(domainId.split('_')[0]) && mod.difficulty <= 2
        );
        activities.push(...foundationalModules.slice(0, 2));
      }
    }

    // Generate next steps
    nextSteps.push("Start with your recommended activities below");
    nextSteps.push("Track progress and celebrate achievements");
    nextSteps.push("Explore cultural connections in learning");

    return {
      strengths,
      growthAreas,
      activities: activities.slice(0, 6), // Limit to 6 recommendations
      nextSteps
    };
  }

  // Get domain-specific strength messages
  private getDomainStrengthMessage(domainId: string): string {
    const messages = {
      'language_literacy': 'Strong reading and language skills! 📚',
      'mathematical_reasoning': 'Great mathematical thinking! 🔢',
      'nutrition_science': 'Excellent understanding of healthy eating! 🥗',
      'scientific_inquiry': 'Wonderful curiosity about how things work! 🔬',
      'cultural_collaboration': 'Amazing teamwork and cultural awareness! 🌍'
    };

    return messages[domainId as keyof typeof messages] || `Great skills in ${domainId}! ⭐`;
  }

  // Get domain-specific growth messages  
  private getDomainGrowthMessage(domainId: string): string {
    const messages = {
      'language_literacy': 'Reading adventures will help build language skills! 📖',
      'mathematical_reasoning': 'Fun math games will strengthen problem-solving! 🎲',
      'nutrition_science': 'Food exploration activities will boost nutrition knowledge! 🍎',
      'scientific_inquiry': 'Hands-on experiments will grow scientific thinking! 🧪',
      'cultural_collaboration': 'Team activities will develop collaboration skills! 👥'
    };

    return messages[domainId as keyof typeof messages] || `More practice with ${domainId} will help! 🎯`;
  }

  // Generate celebration message
  private generateCelebrationMessage(overallScore: number): string {
    if (overallScore >= 80) {
      return "🎉 Outstanding work! You're ready for exciting learning adventures ahead!";
    } else if (overallScore >= 60) {
      return "🌟 Great job completing your assessment! You have wonderful strengths to build on!";
    } else {
      return "🎯 You did it! Every great learner starts somewhere, and you're on a fantastic journey!";
    }
  }
}

export const assessmentEngine = new AdaptiveAssessmentEngine();