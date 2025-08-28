export interface PricingInput {
  planName: 'explorer' | 'global-citizen';
  childrenCount: number;
  billingPeriod: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
}

export interface PricingResult {
  baseCost: number; // in cents
  additionalChildrenCost: number;
  subtotal: number;
  siblingDiscount: number;
  upfrontDiscount: number;
  totalDiscount: number;
  finalAmount: number;
  monthlyEquivalent: number;
  appliedDiscounts: Array<{
    type: string;
    description: string;
    amount: number;
    percentage?: number;
  }>;
}

export interface PricingPlan {
  id: string;
  name: string;
  displayName: string;
  basePriceUsd: number;
  includedChildren: number;
  additionalChildPriceUsd: number;
  features: any;
}

export interface SubscriptionDiscount {
  id?: string;
  discountType: string;
  name?: string;
  description?: string;
  discountValue: number;
  billingPeriod?: string;
  conditions?: any;
  isActive?: boolean;
}

export class PricingCalculator {
  constructor(
    private plans: Map<string, PricingPlan>,
    private discounts: SubscriptionDiscount[]
  ) {}

  calculate(input: PricingInput): PricingResult {
    const plan = this.plans.get(input.planName);
    if (!plan) throw new Error(`Plan ${input.planName} not found`);

    // For Explorer (free) plan, return 0 cost
    if (input.planName === 'explorer') {
      return {
        baseCost: 0,
        additionalChildrenCost: 0,
        subtotal: 0,
        siblingDiscount: 0,
        upfrontDiscount: 0,
        totalDiscount: 0,
        finalAmount: 0,
        monthlyEquivalent: 0,
        appliedDiscounts: []
      };
    }

    // Step 1: Calculate per-child cost ($12.80 per child for Global Citizen)
    const perChildCost = plan.basePriceUsd;
    const baseCost = perChildCost * input.childrenCount;
    
    // Step 2: No additional children cost (each subscription is per-child)
    const additionalChildrenCost = 0;
    
    // Step 3: Calculate subtotal 
    const periodMultiplier = this.getPeriodMultiplier(input.billingPeriod);
    const subtotal = baseCost * periodMultiplier;

    // Step 4: Apply sibling discount (simplified: 5% for 2+ children)
    const siblingDiscountResult = this.calculateSiblingDiscount(subtotal, input.childrenCount);
    const afterSiblingDiscount = subtotal - siblingDiscountResult.amount;

    // Step 5: Apply upfront discount (after sibling discount)
    const upfrontDiscountResult = this.calculateUpfrontDiscount(
      afterSiblingDiscount, 
      input.billingPeriod
    );
    const finalAmount = afterSiblingDiscount - upfrontDiscountResult.amount;

    return {
      baseCost,
      additionalChildrenCost,
      subtotal,
      siblingDiscount: siblingDiscountResult.amount,
      upfrontDiscount: upfrontDiscountResult.amount,
      totalDiscount: siblingDiscountResult.amount + upfrontDiscountResult.amount,
      finalAmount,
      monthlyEquivalent: Math.round(finalAmount / periodMultiplier),
      appliedDiscounts: [
        ...siblingDiscountResult.applied,
        ...upfrontDiscountResult.applied
      ]
    };
  }

  private getPeriodMultiplier(period: string): number {
    switch (period) {
      case 'monthly': return 1;
      case 'quarterly': return 3;
      case 'semi_annual': return 6;
      case 'annual': return 12;
      default: return 1;
    }
  }

  private calculateSiblingDiscount(subtotal: number, totalChildren: number) {
    if (totalChildren < 2) {
      return { amount: 0, applied: [] };
    }

    const siblingDiscount = this.discounts.find(d => d.discountType === 'sibling');
    if (!siblingDiscount) {
      return { amount: 0, applied: [] };
    }

    // Simple 5% discount for families with 2+ children
    const discountPercentage = 5;
    const discountAmount = Math.round(subtotal * (discountPercentage / 100));

    return {
      amount: discountAmount,
      applied: [{
        type: 'sibling',
        description: `${discountPercentage}% multi-child family discount (${totalChildren} children)`,
        amount: discountAmount,
        percentage: discountPercentage
      }]
    };
  }

  private calculateUpfrontDiscount(amount: number, billingPeriod: string) {
    const periodMonths = this.getPeriodMultiplier(billingPeriod);
    if (periodMonths === 1) {
      return { amount: 0, applied: [] };
    }

    const upfrontDiscount = this.discounts.find(d => 
      d.discountType === 'upfront' && d.billingPeriod === billingPeriod
    );

    if (!upfrontDiscount) {
      return { amount: 0, applied: [] };
    }

    const discountAmount = Math.round(amount * (upfrontDiscount.discountValue / 100));

    return {
      amount: discountAmount,
      applied: [{
        type: 'upfront',
        description: `${upfrontDiscount.discountValue}% off ${periodMonths} month${periodMonths > 1 ? 's' : ''} upfront`,
        amount: discountAmount,
        percentage: upfrontDiscount.discountValue
      }]
    };
  }
}