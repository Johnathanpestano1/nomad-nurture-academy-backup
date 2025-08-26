import { type PricingPlan, type SubscriptionDiscount } from "@shared/schema";

export interface PricingInput {
  planName: 'explorer' | 'global-citizen';
  childrenCount: number;
  billingPeriod: 'month' | 'quarter' | 'semi-annual' | 'annual';
}

export interface PricingResult {
  planName: string;
  childrenCount: number;
  billingPeriod: string;
  baseCostPerChild: number; // in cents
  baseCostTotal: number; // base cost * children count
  subtotal: number; // base cost after multiplication
  siblingDiscount: {
    percentage: number;
    amount: number; // in cents
  };
  termDiscount: {
    percentage: number;
    amount: number; // in cents
  };
  totalDiscount: number; // in cents
  finalAmount: number; // in cents
  effectiveMonthlyRate: number; // in cents per month
  appliedDiscounts: Array<{
    type: 'sibling' | 'term';
    description: string;
    percentage: number;
    amount: number; // in cents
  }>;
}

export class PricingCalculator {
  private plans: Map<string, PricingPlan>;
  private discounts: SubscriptionDiscount[];

  constructor(plans: PricingPlan[], discounts: SubscriptionDiscount[]) {
    this.plans = new Map(plans.map(p => [p.name, p]));
    this.discounts = discounts;
  }

  calculate(input: PricingInput): PricingResult {
    const plan = this.plans.get(input.planName);
    if (!plan) {
      throw new Error(`Plan ${input.planName} not found`);
    }

    // Step 1: Calculate base costs
    const baseCostPerChild = Math.round(parseFloat(plan.pricePerChildUsd) * 100); // Convert to cents
    const baseCostTotal = baseCostPerChild * input.childrenCount;
    
    // Step 2: Calculate subtotal for billing period
    const periodMultiplier = this.getPeriodMultiplier(input.billingPeriod);
    const subtotal = baseCostTotal * periodMultiplier;

    // Step 3: Apply sibling discount first (5% per additional child, max 20%)
    const siblingDiscountResult = this.calculateSiblingDiscount(subtotal, input.childrenCount);
    const afterSiblingDiscount = subtotal - siblingDiscountResult.amount;

    // Step 4: Apply term discount after sibling discount
    const termDiscountResult = this.calculateTermDiscount(afterSiblingDiscount, input.billingPeriod);
    const finalAmount = afterSiblingDiscount - termDiscountResult.amount;

    // Step 5: Calculate effective monthly rate
    const effectiveMonthlyRate = Math.round(finalAmount / periodMultiplier);

    return {
      planName: input.planName,
      childrenCount: input.childrenCount,
      billingPeriod: input.billingPeriod,
      baseCostPerChild,
      baseCostTotal,
      subtotal,
      siblingDiscount: siblingDiscountResult,
      termDiscount: termDiscountResult,
      totalDiscount: siblingDiscountResult.amount + termDiscountResult.amount,
      finalAmount,
      effectiveMonthlyRate,
      appliedDiscounts: [
        ...(siblingDiscountResult.percentage > 0 ? [{
          type: 'sibling' as const,
          description: `${siblingDiscountResult.percentage}% off for ${input.childrenCount - 1} additional ${input.childrenCount === 2 ? 'child' : 'children'}`,
          percentage: siblingDiscountResult.percentage,
          amount: siblingDiscountResult.amount
        }] : []),
        ...(termDiscountResult.percentage > 0 ? [{
          type: 'term' as const,
          description: `${termDiscountResult.percentage}% off for ${this.getBillingPeriodLabel(input.billingPeriod)} billing`,
          percentage: termDiscountResult.percentage,
          amount: termDiscountResult.amount
        }] : [])
      ]
    };
  }

  private getPeriodMultiplier(billingPeriod: string): number {
    switch (billingPeriod) {
      case 'month': return 1;
      case 'quarter': return 3;
      case 'semi-annual': return 6;
      case 'annual': return 12;
      default: return 1;
    }
  }

  private calculateSiblingDiscount(amount: number, childrenCount: number): { percentage: number; amount: number } {
    if (childrenCount <= 1) {
      return { percentage: 0, amount: 0 };
    }

    // 5% per additional child, capped at 20% (4 additional children)
    const additionalChildren = childrenCount - 1;
    const discountPercentage = Math.min(additionalChildren * 5, 20);
    const discountAmount = Math.round(amount * (discountPercentage / 100));

    return {
      percentage: discountPercentage,
      amount: discountAmount
    };
  }

  private calculateTermDiscount(amount: number, billingPeriod: string): { percentage: number; amount: number } {
    let discountPercentage = 0;

    switch (billingPeriod) {
      case 'quarter':
        discountPercentage = 5;
        break;
      case 'semi-annual':
        discountPercentage = 10;
        break;
      case 'annual':
        discountPercentage = 20;
        break;
      default:
        discountPercentage = 0;
    }

    const discountAmount = Math.round(amount * (discountPercentage / 100));

    return {
      percentage: discountPercentage,
      amount: discountAmount
    };
  }

  private getBillingPeriodLabel(billingPeriod: string): string {
    switch (billingPeriod) {
      case 'month': return 'monthly';
      case 'quarter': return '3-month';
      case 'semi-annual': return '6-month';
      case 'annual': return 'annual';
      default: return billingPeriod;
    }
  }
}

// Helper function to format price in dollars
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

// Helper function to get plan features
export function getPlanFeatures(planName: string): { 
  dailyTokenLimit: number | null; 
  dailyRequestLimit: number | null; 
  features: string[];
  aiFeatures: string[];
  curriculumAccess: string[];
} {
  switch (planName) {
    case 'explorer':
      return {
        dailyTokenLimit: 10000,
        dailyRequestLimit: 20,
        features: [
          'Text-based AI tutoring only',
          'Single country curriculum (parent chooses)',
          'Basic assessments and weekly summary',
          'Community support',
          'Limited offline packs'
        ],
        aiFeatures: ['text'],
        curriculumAccess: ['single']
      };
    case 'global-citizen':
      return {
        dailyTokenLimit: null, // unlimited
        dailyRequestLimit: null, // unlimited
        features: [
          'Unlimited AI use (fair use policy)',
          'Text + Voice AI tutoring',
          'All curricula (AU/UK/US)',
          'Adaptive assessments',
          'Advanced analytics',
          'Full offline mode',
          'Portfolio exports',
          'Email support',
          'Priority support'
        ],
        aiFeatures: ['text', 'voice'],
        curriculumAccess: ['all']
      };
    default:
      throw new Error(`Unknown plan: ${planName}`);
  }
}