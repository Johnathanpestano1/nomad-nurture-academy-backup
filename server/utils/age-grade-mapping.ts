import { db } from "../db";
import { age_grade_mappings, standards_frameworks } from "@shared/schema";
import { eq, and } from "drizzle-orm";

// Types for age-grade mapping
export interface AgeGradeMapping {
  age: number;
  gradeBand: string;
  yearLevel?: string;
  isTypical: boolean;
}

export interface GradeAgeMapping {
  gradeBand: string;
  typicalAge: number;
  ageRange: { min: number; max: number };
}

export type FrameworkCode = 'ACARA' | 'UK-KS' | 'CCSS' | 'NGSS';

/**
 * Comprehensive age-to-grade mapping utilities for different education systems
 */
export class AgeGradeMappingService {
  // Cache for mappings to avoid repeated DB queries
  private mappingCache = new Map<string, AgeGradeMapping[]>();
  private frameworkCache = new Map<FrameworkCode, string>();

  /**
   * Get framework ID from cache or database
   */
  private async getFrameworkId(frameworkCode: FrameworkCode): Promise<string> {
    if (this.frameworkCache.has(frameworkCode)) {
      return this.frameworkCache.get(frameworkCode)!;
    }

    const [framework] = await db
      .select({ id: standards_frameworks.id })
      .from(standards_frameworks)
      .where(eq(standards_frameworks.code, frameworkCode))
      .limit(1);

    if (!framework) {
      throw new Error(`Framework ${frameworkCode} not found`);
    }

    this.frameworkCache.set(frameworkCode, framework.id);
    return framework.id;
  }

  /**
   * Load mappings from database with caching
   */
  private async loadMappings(frameworkCode: FrameworkCode): Promise<AgeGradeMapping[]> {
    const cacheKey = frameworkCode;
    
    if (this.mappingCache.has(cacheKey)) {
      return this.mappingCache.get(cacheKey)!;
    }

    try {
      const frameworkId = await this.getFrameworkId(frameworkCode);
      
      const mappings = await db
        .select({
          age: age_grade_mappings.age,
          gradeBand: age_grade_mappings.gradeBand,
          yearLevel: age_grade_mappings.yearLevel,
          isTypical: age_grade_mappings.isTypical
        })
        .from(age_grade_mappings)
        .where(eq(age_grade_mappings.frameworkId, frameworkId))
        .orderBy(age_grade_mappings.age);

      this.mappingCache.set(cacheKey, mappings);
      return mappings;
    } catch (error) {
      console.error(`Error loading mappings for ${frameworkCode}:`, error);
      // Return fallback mappings if database fails
      return this.getFallbackMappings(frameworkCode);
    }
  }

  /**
   * Get fallback mappings if database is unavailable
   */
  private getFallbackMappings(frameworkCode: FrameworkCode): AgeGradeMapping[] {
    const fallbackMappings: Record<FrameworkCode, AgeGradeMapping[]> = {
      ACARA: [
        { age: 5, gradeBand: "Foundation", yearLevel: "F", isTypical: true },
        { age: 6, gradeBand: "Year 1", yearLevel: "1", isTypical: true },
        { age: 7, gradeBand: "Year 2", yearLevel: "2", isTypical: true },
        { age: 8, gradeBand: "Year 3", yearLevel: "3", isTypical: true },
        { age: 9, gradeBand: "Year 4", yearLevel: "4", isTypical: true },
        { age: 10, gradeBand: "Year 5", yearLevel: "5", isTypical: true },
        { age: 11, gradeBand: "Year 6", yearLevel: "6", isTypical: true },
        { age: 12, gradeBand: "Year 7", yearLevel: "7", isTypical: true }
      ],
      'UK-KS': [
        { age: 5, gradeBand: "KS1", yearLevel: "Year 1", isTypical: true },
        { age: 6, gradeBand: "KS1", yearLevel: "Year 2", isTypical: true },
        { age: 7, gradeBand: "KS2", yearLevel: "Year 3", isTypical: true },
        { age: 8, gradeBand: "KS2", yearLevel: "Year 4", isTypical: true },
        { age: 9, gradeBand: "KS2", yearLevel: "Year 5", isTypical: true },
        { age: 10, gradeBand: "KS2", yearLevel: "Year 6", isTypical: true },
        { age: 11, gradeBand: "KS3", yearLevel: "Year 7", isTypical: true },
        { age: 12, gradeBand: "KS3", yearLevel: "Year 8", isTypical: true }
      ],
      CCSS: [
        { age: 5, gradeBand: "K", yearLevel: "Kindergarten", isTypical: true },
        { age: 6, gradeBand: "1", yearLevel: "Grade 1", isTypical: true },
        { age: 7, gradeBand: "2", yearLevel: "Grade 2", isTypical: true },
        { age: 8, gradeBand: "3", yearLevel: "Grade 3", isTypical: true },
        { age: 9, gradeBand: "4", yearLevel: "Grade 4", isTypical: true },
        { age: 10, gradeBand: "5", yearLevel: "Grade 5", isTypical: true },
        { age: 11, gradeBand: "6", yearLevel: "Grade 6", isTypical: true },
        { age: 12, gradeBand: "7", yearLevel: "Grade 7", isTypical: true }
      ],
      NGSS: [
        { age: 5, gradeBand: "K", yearLevel: "Kindergarten", isTypical: true },
        { age: 6, gradeBand: "1", yearLevel: "Grade 1", isTypical: true },
        { age: 7, gradeBand: "2", yearLevel: "Grade 2", isTypical: true },
        { age: 8, gradeBand: "3", yearLevel: "Grade 3", isTypical: true },
        { age: 9, gradeBand: "4", yearLevel: "Grade 4", isTypical: true },
        { age: 10, gradeBand: "5", yearLevel: "Grade 5", isTypical: true },
        { age: 11, gradeBand: "6", yearLevel: "Grade 6", isTypical: true },
        { age: 12, gradeBand: "7", yearLevel: "Grade 7", isTypical: true }
      ]
    };

    return fallbackMappings[frameworkCode] || [];
  }

  /**
   * Convert age to grade band for a specific framework
   */
  async ageToGrade(age: number, frameworkCode: FrameworkCode): Promise<string | null> {
    const mappings = await this.loadMappings(frameworkCode);
    
    // Find exact age match (prioritize typical mappings)
    const exactMatch = mappings.find(m => m.age === age && m.isTypical);
    if (exactMatch) {
      return exactMatch.gradeBand;
    }

    // Find any age match if no typical match
    const anyMatch = mappings.find(m => m.age === age);
    if (anyMatch) {
      return anyMatch.gradeBand;
    }

    // Handle edge cases for very young ages
    if (age < 5) {
      switch (frameworkCode) {
        case 'ACARA': return 'Pre-Foundation';
        case 'UK-KS': return 'Early Years';
        case 'CCSS':
        case 'NGSS': return 'Pre-K';
      }
    }

    // For ages beyond our mapping, extrapolate
    if (age > 12) {
      switch (frameworkCode) {
        case 'ACARA': return `Year ${age - 5}`;
        case 'UK-KS': return age <= 14 ? 'KS3' : 'KS4';
        case 'CCSS':
        case 'NGSS': return `${age - 5}`;
      }
    }

    return null;
  }

  /**
   * Convert grade band to typical age
   */
  async gradeToAge(gradeBand: string, frameworkCode: FrameworkCode): Promise<number | null> {
    const mappings = await this.loadMappings(frameworkCode);
    
    const match = mappings.find(m => m.gradeBand === gradeBand && m.isTypical);
    return match?.age || null;
  }

  /**
   * Get all possible grade bands for an age (includes atypical mappings)
   */
  async getAllGradesForAge(age: number, frameworkCode: FrameworkCode): Promise<string[]> {
    const mappings = await this.loadMappings(frameworkCode);
    
    return mappings
      .filter(m => m.age === age)
      .map(m => m.gradeBand)
      .filter((grade, index, arr) => arr.indexOf(grade) === index); // Remove duplicates
  }

  /**
   * Get age range for a grade band
   */
  async getAgeRangeForGrade(gradeBand: string, frameworkCode: FrameworkCode): Promise<{ min: number; max: number } | null> {
    const mappings = await this.loadMappings(frameworkCode);
    
    const matchingMappings = mappings.filter(m => m.gradeBand === gradeBand);
    if (matchingMappings.length === 0) {
      return null;
    }

    const ages = matchingMappings.map(m => m.age);
    return {
      min: Math.min(...ages),
      max: Math.max(...ages)
    };
  }

  /**
   * Determine if an age is typical for a grade band
   */
  async isTypicalAge(age: number, gradeBand: string, frameworkCode: FrameworkCode): Promise<boolean> {
    const mappings = await this.loadMappings(frameworkCode);
    
    const match = mappings.find(m => m.age === age && m.gradeBand === gradeBand);
    return match?.isTypical ?? false;
  }

  /**
   * Get comprehensive mapping information for display
   */
  async getMappingInfo(age: number, frameworkCode: FrameworkCode): Promise<{
    gradeBand: string | null;
    yearLevel?: string;
    isTypical: boolean;
    alternativeGrades: string[];
  }> {
    const mappings = await this.loadMappings(frameworkCode);
    
    // Get primary (typical) mapping
    const primaryMapping = mappings.find(m => m.age === age && m.isTypical);
    
    // Get all possible mappings for this age
    const allMappings = mappings.filter(m => m.age === age);
    
    return {
      gradeBand: primaryMapping?.gradeBand || null,
      yearLevel: primaryMapping?.yearLevel,
      isTypical: !!primaryMapping,
      alternativeGrades: allMappings
        .filter(m => !m.isTypical)
        .map(m => m.gradeBand)
        .filter((grade, index, arr) => arr.indexOf(grade) === index)
    };
  }

  /**
   * Convert between different framework grade systems
   */
  async convertGradeBand(
    gradeBand: string, 
    fromFramework: FrameworkCode, 
    toFramework: FrameworkCode
  ): Promise<string | null> {
    // Get typical age for the source grade band
    const age = await this.gradeToAge(gradeBand, fromFramework);
    if (!age) {
      return null;
    }

    // Convert to target framework grade band
    return await this.ageToGrade(age, toFramework);
  }

  /**
   * Generate age range string (e.g., "5-6", "7-8") for a grade band
   */
  async getAgeRangeString(gradeBand: string, frameworkCode: FrameworkCode): Promise<string | null> {
    const ageRange = await this.getAgeRangeForGrade(gradeBand, frameworkCode);
    if (!ageRange) {
      return null;
    }

    return ageRange.min === ageRange.max 
      ? `${ageRange.min}` 
      : `${ageRange.min}-${ageRange.max}`;
  }

  /**
   * Clear cache (useful for testing or when mappings are updated)
   */
  clearCache(): void {
    this.mappingCache.clear();
    this.frameworkCache.clear();
  }

  /**
   * Bulk convert multiple ages to grade bands
   */
  async bulkAgeToGrade(ages: number[], frameworkCode: FrameworkCode): Promise<Map<number, string | null>> {
    const mappings = await this.loadMappings(frameworkCode);
    const result = new Map<number, string | null>();

    for (const age of ages) {
      const mapping = mappings.find(m => m.age === age && m.isTypical);
      result.set(age, mapping?.gradeBand || null);
    }

    return result;
  }

  /**
   * Get supported age range for a framework
   */
  async getSupportedAgeRange(frameworkCode: FrameworkCode): Promise<{ min: number; max: number }> {
    const mappings = await this.loadMappings(frameworkCode);
    
    if (mappings.length === 0) {
      return { min: 2, max: 12 }; // Default range
    }

    const ages = mappings.map(m => m.age);
    return {
      min: Math.min(...ages),
      max: Math.max(...ages)
    };
  }
}

// Export singleton instance
export const ageGradeMappingService = new AgeGradeMappingService();

// Export utility functions for common use cases
export const ageToGrade = (age: number, framework: FrameworkCode) => 
  ageGradeMappingService.ageToGrade(age, framework);

export const gradeToAge = (gradeBand: string, framework: FrameworkCode) => 
  ageGradeMappingService.gradeToAge(gradeBand, framework);

export const getAgeRange = (gradeBand: string, framework: FrameworkCode) => 
  ageGradeMappingService.getAgeRangeForGrade(gradeBand, framework);

export const convertBetweenFrameworks = (
  gradeBand: string, 
  fromFramework: FrameworkCode, 
  toFramework: FrameworkCode
) => ageGradeMappingService.convertGradeBand(gradeBand, fromFramework, toFramework);